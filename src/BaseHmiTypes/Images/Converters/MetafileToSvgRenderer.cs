using System;
using System.Collections.Generic;
using System.Globalization;
using System.Text;

namespace BaseHmiTypes.Images.Converters;

public sealed class MetafileToSvgRenderer
{
    private const string ClipViewportToken = "__METAFILE_CLIP_VIEWPORT__";
    private const string DefaultClipViewportToken = "__METAFILE_DEFAULT_CLIP_VIEWPORT__";
    private sealed class ClipExpansion { public double X; public double Y; }
    public string? Render(byte[] bytes, string? extension = null)
    {
        var normalized = extension?.ToLowerInvariant();
        if (normalized == ".emf" || IsEmf(bytes))
            return RenderEmf(bytes);
        if (normalized == ".wmf" || IsWmf(bytes))
            return RenderWmf(bytes);
        return null;
    }

    private static bool IsEmf(byte[] bytes)
    {
        return bytes.Length >= 44 && U32(bytes, 0) == EMR.Header && U32(bytes, 40) == 0x464d4520;
    }

    private static bool IsWmf(byte[] bytes)
    {
        if (bytes.Length < 18)
            return false;
        return U32(bytes, 0) == PlaceableWmfKey || U16(bytes, 0) == 1 || U16(bytes, 0) == 2;
    }

    private string? RenderEmf(byte[] bytes)
    {
        if (!IsEmf(bytes))
            return null;

        var viewBox = EmfHeaderViewBox(bytes) ?? NormalizeViewBox(new ViewBox
        {
            X = I32(bytes, 8),
            Y = I32(bytes, 12),
            Width = I32(bytes, 16) - I32(bytes, 8) + 1,
            Height = I32(bytes, 20) - I32(bytes, 12) + 1,
        });
        var state = CreateInitialState();
        // An EMF playback DC starts with the stock white brush, not NULL_BRUSH.
        state.Brush = new BrushObject { Color = "#ffffff" };
        var mappingDevice = EmfMappingDevice(bytes);
        var stateStack = new Stack<DrawState>();
        var objects = new Dictionary<uint, MetafileObject>();
        var elements = new List<string>();
        var defs = new List<string>();
        var hatchPatterns = new Dictionary<string, string>();
        var clipSequence = 0;
        var clipExpansion = new ClipExpansion();

        foreach (var record in EmfRecords(bytes))
        {
            if (UsesEmfMapping(record.Type) && (record.Type != EMR.SetPixelV || record.Size >= 20)) PrepareEmfMapping(state);
            (state.CurrentX, state.CurrentY) = TransformPoint(state, state.LogicalCurrentX, state.LogicalCurrentY);
            var firstElement = elements.Count;
            var dataOffset = record.Offset + 8;
            var dataEnd = record.Offset + record.Size;
            if (dataEnd > bytes.Length)
                break;
            if (UsesEmfBrush(record.Type) && state.CurrentPath is null
                && (record.Type is not (EMR.FillPath or EMR.StrokeAndFillPath) || state.SelectedPath is { Count: > 0 }))
                state.ResolvedBrushFill = ResolveBrushFill(state.Brush, state, defs, hatchPatterns);

            switch (record.Type)
            {
                case EMR.SetBrushOrgEx:
                    if (record.Size >= 16) { state.BrushOrgX = I32(bytes, dataOffset); state.BrushOrgY = I32(bytes, dataOffset + 4); }
                    break;
                case EMR.SetBkMode:
                    if (record.Size >= 12 && U32(bytes, dataOffset) is var backgroundMode && (backgroundMode == 1 || backgroundMode == 2))
                        state.BackgroundMode = (int)backgroundMode;
                    break;
                case EMR.SetBkColor:
                    if (record.Size >= 12) state.BackgroundColor = ColorRef(bytes, dataOffset);
                    break;
                case EMR.SetMapMode:
                    if (record.Size >= 12) SetEmfMapMode(state, I32(bytes, dataOffset), mappingDevice);
                    break;
                case EMR.SetWindowOrgEx:
                    if (record.Size >= 16) { state.WindowOrgX = I32(bytes, dataOffset); state.WindowOrgY = I32(bytes, dataOffset + 4); }
                    break;
                case EMR.SetWindowExtEx:
                    if (record.Size >= 16) SetEmfExtents(state, I32(bytes, dataOffset), I32(bytes, dataOffset + 4), false);
                    break;
                case EMR.SetViewportOrgEx:
                    if (record.Size >= 16) { state.ViewportOrgX = I32(bytes, dataOffset); state.ViewportOrgY = I32(bytes, dataOffset + 4); }
                    break;
                case EMR.SetViewportExtEx:
                    if (record.Size >= 16) SetEmfExtents(state, I32(bytes, dataOffset), I32(bytes, dataOffset + 4), true);
                    break;
                case EMR.ScaleWindowExtEx:
                case EMR.ScaleViewportExtEx:
                    if (record.Size >= 24) ScaleEmfExtents(state, I32(bytes, dataOffset), I32(bytes, dataOffset + 4), I32(bytes, dataOffset + 8), I32(bytes, dataOffset + 12), record.Type == EMR.ScaleViewportExtEx);
                    break;
                case EMR.SetPolyFillMode:
                    state.FillRule = PolyFillRule(U32(bytes, dataOffset));
                    break;
                case EMR.SetArcDirection:
                    if (record.Size >= 12 && U32(bytes, dataOffset) is var direction && (direction == 1 || direction == 2))
                        state.ClockwiseShapes = direction == 2;
                    break;
                case EMR.SetTextColor:
                    state.TextColor = ColorRef(bytes, dataOffset);
                    break;
                case EMR.SetMiterLimit:
                    if (record.Size >= 12)
                    {
                        var limit = F32(bytes, dataOffset);
                        if (!float.IsNaN(limit) && !float.IsInfinity(limit) && limit >= 1) state.MiterLimit = limit;
                    }
                    break;
                case EMR.SaveDc:
                    stateStack.Push(CloneState(state));
                    break;
                case EMR.RestoreDc:
                    if (record.Size >= 12) RestoreRelativeState(state, stateStack, I32(bytes, dataOffset));
                    break;
                case EMR.SetWorldTransform:
                    if (record.Size >= 32)
                    {
                        var value = ReadTransform(bytes, dataOffset);
                        if (!IsSingularTransform(value)) { state.WorldTransform = value;state.AdvancedCoordinates=true; }
                    }
                    break;
                case EMR.ModifyWorldTransform:
                    if (record.Size >= 36)
                    {
                        var value=ReadTransform(bytes,dataOffset);var mode=U32(bytes,dataOffset+24);
                        state.WorldTransform = ModifyWorldTransform(state.WorldTransform,value,mode);
                        if(mode==1||mode>=2&&mode<=4&&!IsSingularTransform(value))state.AdvancedCoordinates=true;
                    }
                    break;
                case EMR.CreatePen:
                    if (record.Size < 28) break;
                    objects[U32(bytes, dataOffset)] = new PenObject
                    {
                        // LogPen.Width.x supplies the width; Width.y is ignored.
                        // The complete 16-byte LogPen ends inside this record.
                        Width = Math.Max(1, Math.Abs((double)I32(bytes, dataOffset + 8))),
                        LogicalWidth = Math.Abs((double)I32(bytes, dataOffset + 8)),
                        Color = ColorRef(bytes, dataOffset + 16),
                        None = (U32(bytes, dataOffset + 4) & 0xF) == 5,
                        DashArray = Math.Abs((double)I32(bytes, dataOffset + 8)) <= 1 ? CosmeticPattern(U32(bytes, dataOffset + 4) & 0xf) : null,
                        CosmeticDashes = Math.Abs((double)I32(bytes, dataOffset + 8)) <= 1 && (U32(bytes, dataOffset + 4) & 0xf) is >= 1 and <= 4,
                        OpaqueDashGaps = true,
                    };
                    break;
                case EMR.CreateBrushIndirect:
                    if (record.Size < 24) break;
                    objects[U32(bytes, dataOffset)] = new BrushObject
                    {
                        Color = ColorRef(bytes, dataOffset + 8),
                        None = U32(bytes, dataOffset + 4) == 1,
                        Hatch = U32(bytes, dataOffset + 4) == 2 && U32(bytes, dataOffset + 12) <= 5 ? (int)U32(bytes, dataOffset + 12) : (int?)null,
                    };
                    break;
                case EMR.ExtCreateFontIndirectW:
                    objects[U32(bytes, dataOffset)] = ReadEmfFont(bytes, dataOffset + 4, record.Size - 12);
                    break;
                case EMR.ExtCreatePen:
                    if (record.Size < 52) break;
                    var extendedPenStyle = U32(bytes, dataOffset + 20);
                    var geometricPen = (extendedPenStyle & 0xF0000) == 0x10000;
                    var extendedPenWidth = ScaledPenWidth(state, I32(bytes, dataOffset + 24));
                    double[]? dashArray = null;
                    if (geometricPen && !TryReadGeometricDashes(bytes, record, extendedPenStyle, extendedPenWidth, state, out dashArray)) break;
                    if (!geometricPen && (extendedPenStyle & 0xf) is 1 or 2 or 3 or 4 or 7 or 8)
                    {
                        if (U32(bytes, dataOffset + 24) != 1 || !TryReadCosmeticDashes(bytes, record, extendedPenStyle, out dashArray)) break;
                        extendedPenWidth = 1;
                    }
                    objects[U32(bytes, dataOffset)] = new PenObject
                    {
                        Width = extendedPenWidth,
                        DashArray = dashArray,
                        CosmeticDashes = !geometricPen && dashArray is not null,
                        GeometricWidth = geometricPen ? U32(bytes,dataOffset+24) : (double?)null,
                        Color = ColorRef(bytes, dataOffset + 32),
                        None = (U32(bytes, dataOffset + 20) & 0x0000000f) == 5,
                        LineCap = geometricPen ? (extendedPenStyle & 0xF00) switch
                        {
                            0 => "round", 0x100 => "square", 0x200 => "butt", _ => null,
                        } : null,
                        LineJoin = geometricPen ? (extendedPenStyle & 0xF000) switch
                        {
                            0 => "round", 0x1000 => "bevel", 0x2000 => "miter", _ => null,
                        } : null,
                    };
                    break;
                case EMR.SelectObject:
                    SelectObject(state, EmfStockObject(U32(bytes, dataOffset)) ?? (objects.TryGetValue(U32(bytes, dataOffset), out var obj) ? obj : null));
                    break;
                case EMR.DeleteObject:
                    objects.Remove(U32(bytes, dataOffset));
                    break;
                case EMR.MoveToEx:
                    state.CosmeticPhase = 0;
                    state.LogicalCurrentX = I32(bytes, dataOffset);
                    state.LogicalCurrentY = I32(bytes, dataOffset + 4);
                    (state.CurrentX, state.CurrentY) = TransformPoint(state, I32(bytes, dataOffset), I32(bytes, dataOffset + 4));
                    if (state.CurrentPath is not null)
                    {
                        AppendNativePoint(state.CurrentPath,"M",(state.CurrentX,state.CurrentY),state);
                        state.PathStartX = state.CurrentX;
                        state.PathFigureClosed = false;
                        state.PathStartY = state.CurrentY;
                        state.PathEndX = state.CurrentX;
                        state.PathEndY = state.CurrentY;
                    }

                    break;
                case EMR.LineTo:
                    {
                        var point = TransformPoint(state, I32(bytes, dataOffset), I32(bytes, dataOffset + 4));
                        if (state.CurrentPath is not null)
                        {
                            EnsurePathPosition(state);
                            AppendNativePoint(state.CurrentPath,"L",point,state);
                            state.PathEndX = point.X;
                            state.PathEndY = point.Y;
                        }
                        else
                            elements.Add(LineElement(state.CurrentX, state.CurrentY, point.X, point.Y, state,
                                state.LogicalCurrentX!=Math.Truncate(state.LogicalCurrentX)||state.LogicalCurrentY!=Math.Truncate(state.LogicalCurrentY)));
                        state.CurrentX = point.X;
                        state.CurrentY = point.Y;
                        state.LogicalCurrentX = I32(bytes, dataOffset);
                        state.LogicalCurrentY = I32(bytes, dataOffset + 4);
                        break;
                    }
                case EMR.SetPixelV:
                    if (record.Size >= 20)
                    {
                        var pixel = TransformPoint(state, I32(bytes, dataOffset), I32(bytes, dataOffset + 4));
                        var x = Math.Floor(pixel.X + 0.5); var y = Math.Floor(pixel.Y + 0.5);
                        if (!double.IsNaN(x) && !double.IsNaN(y) && x >= int.MinValue && x <= int.MaxValue && y >= int.MinValue && y <= int.MaxValue)
                            elements.Add($"<rect x=\"{Number(x)}\" y=\"{Number(y)}\" width=\"1\" height=\"1\" fill=\"{ColorRef(bytes, dataOffset + 8)}\"{ClipAttr(state)} />");
                    }
                    break;
                case EMR.BeginPath:
                    state.SelectedPath = null;
                    state.CurrentPath = new MetafilePath();
                    state.PathFigureClosed = false;
                    state.PathStartX = null;
                    state.PathStartY = null;
                    state.PathEndX = null;
                    state.PathEndY = null;
                    break;
                case EMR.EndPath:
                    if (state.CurrentPath is not null)
                    {
                        state.SelectedPath = state.CurrentPath;
                        ResetPathConstruction(state);
                    }
                    break;
                case EMR.AbortPath:
                    state.SelectedPath = null;
                    ResetPathConstruction(state);
                    break;
                case EMR.FlattenPath:
                    if(state.SelectedPath is {} selected&&TryFlattenStoredPath(selected,out var flattened))state.SelectedPath=flattened;
                    break;
                case EMR.WidenPath:
                    if(state.SelectedPath is {} line&&TryWidenStoredLine(line,state,out var outline))state.SelectedPath=outline;
                    break;
                case EMR.CloseFigure:
                    if (state.CurrentPath is { Count: > 0 } && !state.PathFigureClosed)
                    {
                        // Pending MoveTo commands are not geometry; GDI closes
                        // the preceding drawn figure without moving DC position.
                        while (state.CurrentPath.Count > 0 && state.CurrentPath[state.CurrentPath.Count - 1].StartsWith("M ", StringComparison.Ordinal))
                            state.CurrentPath.RemoveAt(state.CurrentPath.Count - 1);
                        if (state.CurrentPath.Count > 0 && state.CurrentPath[state.CurrentPath.Count - 1] != "Z") state.CurrentPath.Add("Z");
                        state.PathEndX = state.PathStartX;
                        state.PathEndY = state.PathStartY;
                        state.PathFigureClosed = true;
                    }

                    break;
                case EMR.SelectClipPath:
                    if (record.Size >= 12 && U32(bytes, dataOffset) is var clipMode && clipMode >= 1 && clipMode <= 5 && state.SelectedPath is { Count: > 0 })
                    {
                        SelectPathClip(state, clipMode, viewBox, defs, ++clipSequence);
                        state.SelectedPath = null;
                    }
                    break;
                case EMR.IntersectClipRect:
                case EMR.ExcludeClipRect:
                    if (record.Size >= 24)
                        CombineRectClip(I32(bytes, dataOffset), I32(bytes, dataOffset + 4), I32(bytes, dataOffset + 8), I32(bytes, dataOffset + 12), record.Type == EMR.IntersectClipRect ? 1u : 4u, state, viewBox, defs, ++clipSequence, true);
                    break;
                case EMR.ExtSelectClipRgn:
                    {
                        if (record.Size < 16) break;
                        var regionBytes = U32(bytes, dataOffset);
                        var mode = U32(bytes, dataOffset + 4);
                        if (mode < 1 || mode > 5) break;
                        if (regionBytes == 0)
                        {
                            if (mode == 5) { state.ActiveClipId = null; state.ActiveMaskId = null; }
                            break;
                        }
                        var geometry = ReadEmfClipRegion(bytes, record, regionBytes);
                        if (geometry is not null) CombineClipGeometry(state, geometry, mode, viewBox, defs, ++clipSequence);
                        break;
                    }
                case EMR.OffsetClipRgn:
                    if (record.Size >= 16)
                    {
                        var x = (double)I32(bytes, dataOffset); var y = (double)I32(bytes, dataOffset + 4);
                        var t = state.WorldTransform;
                        var dx = (x * t.M11 + y * t.M21) * state.ViewportExtX / (state.WindowExtX == 0 ? 1 : state.WindowExtX);
                        var dy = (x * t.M12 + y * t.M22) * state.ViewportExtY / (state.WindowExtY == 0 ? 1 : state.WindowExtY);
                        OffsetSelectedClip(dx, dy, state, defs, ref clipSequence, clipExpansion);
                    }
                    break;
                case EMR.FillRgn:
                case EMR.PaintRgn:
                    if (record.Size >= (record.Type == EMR.PaintRgn ? 60 : 64))
                    {
                        var selectedBrush = record.Type == EMR.PaintRgn;
                        var index = selectedBrush ? 0 : U32(bytes, dataOffset + 20);
                        var fillBrush = selectedBrush ? state.Brush : EmfStockObject(index) ?? (objects.TryGetValue(index, out var candidate) ? candidate : null);
                        if (fillBrush is not BrushObject { None: false } brush) break;
                        var rectangles = ReadEmfRegionRectangles(bytes, record, U32(bytes, dataOffset + 16), selectedBrush ? 28 : 32);
                        if (rectangles is null || rectangles.Count == 0) break;
                        PrepareEmfMapping(state);
                        var geometry = EmfRegionGeometry(rectangles, state);
                        if (geometry is not null) elements.Add($"<path {geometry} stroke=\"none\" fill=\"{ResolveBrushFill(brush, state, defs, hatchPatterns)}\"{ClipAttr(state)} />");
                    }
                    break;
                case EMR.SetMetaRgn:
                    SetMetaRegion(state, defs, ref clipSequence);
                    break;
                case EMR.PolylineTo:
                case EMR.PolylineTo16:
                case EMR.PolyBezier:
                case EMR.PolyBezier16:
                case EMR.PolyBezierTo:
                case EMR.PolyBezierTo16:
                    DrawEmfPointCurve(bytes, record, state, elements);
                    break;
                case EMR.PolyDraw16:
                case EMR.PolyDraw:
                    DrawEmfPolyDraw(state, bytes, record, elements);
                    break;
                case EMR.Rectangle:
                case EMR.Ellipse:
                    {
                        if (record.Size < 24) break;
                        if (state.CurrentPath is not null)
                        {
                            AppendEmfShapePath(bytes, dataOffset, record.Type == EMR.Ellipse, state);
                            break;
                        }
                        if (state.WorldTransform.M12 != 0 || state.WorldTransform.M21 != 0 || record.Type==EMR.Ellipse&&state.Pen.CosmeticDashes)
                        {
                            elements.Add(PathElement(EmfShapePath(bytes, dataOffset, record.Type == EMR.Ellipse, state, out _), state, PathPaintMode.Paint));
                            break;
                        }
                        var rect = TransformRect(state, I32(bytes, dataOffset), I32(bytes, dataOffset + 4), I32(bytes, dataOffset + 8), I32(bytes, dataOffset + 12));
                        elements.Add(record.Type == EMR.Ellipse
                            ? EllipseElement(rect.Left, rect.Top, rect.Right, rect.Bottom, state)
                            : RectElement(rect.Left, rect.Top, rect.Right, rect.Bottom, state));
                        break;
                    }
                case EMR.RoundRect:
                    if (record.Size >= 32)
                        DrawRoundRect(I32(bytes, dataOffset), I32(bytes, dataOffset + 4), I32(bytes, dataOffset + 8), I32(bytes, dataOffset + 12), I32(bytes, dataOffset + 16), I32(bytes, dataOffset + 20), state, elements, true);
                    break;
                case EMR.AngleArc:
                    if (record.Size >= 28)
                        DrawAngleArc(I32(bytes, dataOffset), I32(bytes, dataOffset + 4), U32(bytes, dataOffset + 8), F32(bytes, dataOffset + 12), F32(bytes, dataOffset + 16), state, elements);
                    break;
                case EMR.Arc:
                case EMR.Chord:
                case EMR.Pie:
                case EMR.ArcTo:
                    if (record.Size >= 40)
                        DrawArc(record.Type, I32(bytes, dataOffset), I32(bytes, dataOffset + 4), I32(bytes, dataOffset + 8), I32(bytes, dataOffset + 12), I32(bytes, dataOffset + 16), I32(bytes, dataOffset + 20), I32(bytes, dataOffset + 24), I32(bytes, dataOffset + 28), state, elements, true);
                    break;
                case EMR.Polygon16:
                case EMR.Polyline16:
                case EMR.Polygon:
                case EMR.Polyline:
                    {
                        var shortPoints = record.Type == EMR.Polygon16 || record.Type == EMR.Polyline16;
                        var points = MapPoints(ReadEmfPointArray32(bytes, record, shortPoints), state);
                        if (points.Count < 2) break;
                        var closed = record.Type == EMR.Polygon || record.Type == EMR.Polygon16;
                        if (state.CurrentPath is null)
                            elements.Add(PolyElement(points, closed, state));
                        else
                        {
                            // These records start independent figures and do not change
                            // the DC's current position, unlike POLYLINETO.
                            AppendNativePoint(state.CurrentPath,"M",points[0],state);
                            for (var index = 1; index < points.Count; index++)
                                AppendNativePoint(state.CurrentPath,"L",points[index],state);
                            if (closed) state.CurrentPath.Add("Z");
                            state.PathFigureClosed = closed;
                            state.PathStartX = points[0].X;
                            state.PathStartY = points[0].Y;
                            state.PathEndX = closed ? points[0].X : points[points.Count - 1].X;
                            state.PathEndY = closed ? points[0].Y : points[points.Count - 1].Y;
                        }
                        break;
                    }
                case EMR.PolyPolygon16:
                case EMR.PolyPolyline16:
                case EMR.PolyPolygon:
                case EMR.PolyPolyline:
                    {
                        var closed = record.Type == EMR.PolyPolygon || record.Type == EMR.PolyPolygon16;
                        var shortPoints = record.Type == EMR.PolyPolygon16 || record.Type == EMR.PolyPolyline16;
                        var path = new MetafilePath();
                        foreach (var figure in ReadEmfCompoundPoints(bytes, record, shortPoints))
                        {
                            var points = MapPoints(figure, state);
                            AppendNativePoint(path,"M",points[0],state);
                            for (var index = 1; index < points.Count; index++)
                                AppendNativePoint(path,"L",points[index],state);
                            if (closed) path.Add("Z");
                            if (state.CurrentPath is not null)
                            {
                                state.PathStartX = points[0].X;
                                state.PathFigureClosed = closed;
                                state.PathStartY = points[0].Y;
                                state.PathEndX = closed ? points[0].X : points[points.Count - 1].X;
                                state.PathEndY = closed ? points[0].Y : points[points.Count - 1].Y;
                            }
                        }
                        if (path.Count == 0) break;
                        if (state.CurrentPath is not null) state.CurrentPath.AddRange(path);
                        else elements.Add(PathElement(path, state, closed ? PathPaintMode.Paint : PathPaintMode.Stroke));
                        break;
                    }
                case EMR.FillPath:
                    if (state.SelectedPath is { Count: > 0 })
                        elements.Add(PathElement(state.SelectedPath, state, PathPaintMode.Fill));
                    state.SelectedPath = null;
                    break;
                case EMR.StrokePath:
                    if (state.SelectedPath is { Count: > 0 })
                        elements.Add(StoredPathElement(state.SelectedPath, state, PathPaintMode.Stroke));
                    state.SelectedPath = null;
                    break;
                case EMR.StrokeAndFillPath:
                    if (state.SelectedPath is { Count: > 0 })
                        elements.Add(PathElement(state.SelectedPath, state, PathPaintMode.Paint));
                    state.SelectedPath = null;
                    break;
                case EMR.ExtTextOutW:
                    {
                        var text = EmfTextElement(bytes, record, state);
                        if (text is not null)
                            elements.Add(text);
                        break;
                    }
                case EMR.StretchDiBits:
                    {
                        var image = EmfStretchDibitsElement(bytes, dataOffset, viewBox, state);
                        if (image is not null)
                            elements.Add(image);
                        break;
                    }
            }
            if (!UsesNativeCosmeticDashes(state) && !state.Pen.None && elements.Skip(firstElement).Any(element=>element.Contains(StrokeAttrs(state))))
            { state.StyledPen=state.Pen; state.CosmeticPhase=0; }
            ApplyCosmeticGapBackground(elements, firstElement, state);
            // The metaregion is independent of the selected clip on each drawing.
            if (state.MetaMaskId is not null && elements.Count > firstElement)
            {
                elements.Insert(firstElement, $"<g mask=\"url(#{state.MetaMaskId})\">");
                elements.Add("</g>");
            }
        }

        ResolveClipViewport(defs, viewBox, clipExpansion);
        return SvgDocument(viewBox, elements, defs);
    }

    private string? RenderWmf(byte[] bytes)
    {
        if (!IsWmf(bytes))
            return null;

        var embeddedEmf = ExtractWmfcEmf(bytes);
        if (embeddedEmf is not null)
        {
            var svg = RenderEmf(embeddedEmf);
            if (svg is not null)
                return svg;
        }

        var placeable = U32(bytes, 0) == PlaceableWmfKey;
        var headerOffset = WmfHeaderOffset(bytes);
        var start = headerOffset + 18;
        var rawViewBox = placeable
            ? new ViewBox { X = I16(bytes, 6), Y = I16(bytes, 8), Width = I16(bytes, 10) - I16(bytes, 6), Height = I16(bytes, 12) - I16(bytes, 8) }
            : new ViewBox { X = 0, Y = 0, Width = 1000, Height = 1000 };
        var mirrorVertically = placeable && ShouldMirrorPlaceableWmfVertically(bytes, start, rawViewBox);
        var viewBox = NormalizeViewBox(rawViewBox);
        var state = CreateInitialState();
        var objects = new List<MetafileObject?>();
        var elements = new List<string>();
        var defs = new List<string>();
        var clipSequence = 0;
        var clipExpansion = new ClipExpansion();
        var windowOrg = (X: viewBox.X, Y: viewBox.Y);
        var windowExt = (X: viewBox.Width, Y: viewBox.Height);
        var hasExplicitWindow = false;
        var bounds = new BoundsBuilder();

        foreach (var record in WmfRecords(bytes, start))
        {
            var p = record.Offset + 6;
            switch (record.Type)
            {
                case META.SetWindowOrg:
                    windowOrg = (I16(bytes, p + 2), I16(bytes, p));
                    viewBox = NormalizeViewBox(new ViewBox { X = windowOrg.X, Y = windowOrg.Y, Width = windowExt.X, Height = windowExt.Y });
                    hasExplicitWindow = true;
                    break;
                case META.SetWindowExt:
                    windowExt = (I16(bytes, p + 2), I16(bytes, p));
                    viewBox = NormalizeViewBox(new ViewBox { X = windowOrg.X, Y = windowOrg.Y, Width = windowExt.X, Height = windowExt.Y });
                    mirrorVertically = windowExt.Y < 0;
                    hasExplicitWindow = true;
                    break;
                case META.SetPolyFillMode:
                    state.FillRule = PolyFillRule(U16(bytes, p));
                    break;
                case META.IntersectClipRect:
                case META.ExcludeClipRect:
                    if (record.SizeBytes >= 14)
                        CombineRectClip(I16(bytes, p + 6), I16(bytes, p + 4), I16(bytes, p + 2), I16(bytes, p), record.Type == META.IntersectClipRect ? 1u : 4u, state, null, defs, ++clipSequence, false);
                    break;
                case META.OffsetClipRgn:
                    if (record.SizeBytes >= 10)
                        OffsetSelectedClip(I16(bytes, p + 2), I16(bytes, p), state, defs, ref clipSequence, clipExpansion);
                    break;
                case META.CreatePenIndirect:
                    var logicalWidth = Math.Abs((int)I16(bytes, p + 2));
                    AddWmfObject(objects, new PenObject
                    {
                        Width = Math.Max(1, logicalWidth),
                        LogicalWidth = logicalWidth,
                        Color = ColorRef(bytes, p + 6),
                        None = U16(bytes, p) == 5
                    });
                    break;
                case META.CreateBrushIndirect:
                    AddWmfObject(objects, new BrushObject { Color = ColorRef(bytes, p + 2), None = U16(bytes, p) == 1 });
                    break;
                case META.SelectObject:
                    SelectObject(state, U16(bytes, p) < objects.Count ? objects[U16(bytes, p)] : null);
                    break;
                case META.DeleteObject:
                    if (U16(bytes, p) < objects.Count)
                        objects[U16(bytes, p)] = null;
                    break;
                case META.MoveTo:
                    state.CurrentY = I16(bytes, p);
                    state.CurrentX = I16(bytes, p + 2);
                    break;
                case META.LineTo:
                    {
                        var y = I16(bytes, p);
                        var x = I16(bytes, p + 2);
                        bounds.Add(state.CurrentX, state.CurrentY);
                        bounds.Add(x, y);
                        elements.Add(LineElement(state.CurrentX, state.CurrentY, x, y, state));
                        state.CurrentX = x;
                        state.CurrentY = y;
                        break;
                    }
                case META.Rectangle:
                    {
                        var left = I16(bytes, p + 6);
                        var top = I16(bytes, p + 4);
                        var right = I16(bytes, p + 2);
                        var bottom = I16(bytes, p);
                        bounds.Add(left, top);
                        bounds.Add(right, bottom);
                        elements.Add(RectElement(left, top, right, bottom, state));
                        break;
                    }
                case META.RoundRect:
                    if (record.SizeBytes >= 18)
                    {
                        var left = I16(bytes, p + 10);var top = I16(bytes, p + 8);
                        var right = I16(bytes, p + 6);var bottom = I16(bytes, p + 4);
                        bounds.Add(left, top);bounds.Add(right, bottom);
                        DrawRoundRect(left, top, right, bottom, I16(bytes, p + 2), I16(bytes, p), state, elements, false);
                    }
                    break;
                case META.Arc:
                case META.Chord:
                case META.Pie:
                    if (record.SizeBytes >= 22)
                    {
                        var left = I16(bytes, p + 14);var top = I16(bytes, p + 12);var right = I16(bytes, p + 10);var bottom = I16(bytes, p + 8);
                        bounds.Add(left, top);bounds.Add(right, bottom);
                        DrawArc(record.Type == META.Arc ? EMR.Arc : record.Type == META.Chord ? EMR.Chord : EMR.Pie, left, top, right, bottom, I16(bytes, p + 6), I16(bytes, p + 4), I16(bytes, p + 2), I16(bytes, p), state, elements, false);
                    }
                    break;
                case META.Ellipse:
                    {
                        var left = I16(bytes, p + 6);
                        var top = I16(bytes, p + 4);
                        var right = I16(bytes, p + 2);
                        var bottom = I16(bytes, p);
                        bounds.Add(left, top);
                        bounds.Add(right, bottom);
                        elements.Add(EllipseElement(left, top, right, bottom, state));
                        break;
                    }
                case META.Polygon:
                    {
                        var points = ReadWmfPoints(bytes, p);
                        bounds.Add(points);
                        elements.Add(PolyElement(points, true, state));
                        break;
                    }
                case META.PolyPolygon:
                    foreach (var points in ReadWmfPolyPolygon(bytes, p))
                    {
                        bounds.Add(points);
                        elements.Add(PolyElement(points, true, state));
                    }
                    break;
                case META.Polyline:
                    {
                        var points = ReadWmfPoints(bytes, p);
                        bounds.Add(points);
                        elements.Add(PolyElement(points, false, state));
                        break;
                    }
                case META.StretchDib:
                    {
                        var image = WmfStretchDibElement(bytes, record, state);
                        if (image is not null)
                            elements.Add(image);
                        break;
                    }
            }
        }

        if (!placeable && !hasExplicitWindow && bounds.HasValue)
            viewBox = bounds.ToViewBox();

        var mirroredElements = elements;
        if (mirrorVertically)
            mirroredElements = MirrorElementsVertically(mirroredElements, viewBox);

        ResolveClipViewport(defs, viewBox, clipExpansion);
        return SvgDocument(viewBox, mirroredElements, defs);
    }

    private static void AddWmfObject(IList<MetafileObject?> objects, MetafileObject obj)
    {
        for (var index = 0; index < objects.Count; index++)
        {
            if (objects[index] == null)
            {
                objects[index] = obj;
                return;
            }
        }

        objects.Add(obj);
    }

    private const uint PlaceableWmfKey = 0x9ac6cdd7;
    private const ushort WmfEscapeFunctionPrivate = 0x000f;

    private static IEnumerable<EmfRecord> EmfRecords(byte[] bytes)
    {
        var offset = 0;
        while (offset + 8 <= bytes.Length)
        {
            var type = U32(bytes, offset);
            var size = U32(bytes, offset + 4);
            if (size < 8 || offset + size > bytes.Length)
                yield break;
            yield return new EmfRecord(type, offset, (int)size);
            if (type == EMR.Eof)
                yield break;
            offset += (int)size;
        }
    }

    private static IEnumerable<WmfRecord> WmfRecords(byte[] bytes, int start)
    {
        var offset = start;
        while (offset + 6 <= bytes.Length)
        {
            var sizeWords = U32(bytes, offset);
            var type = U16(bytes, offset + 4);
            var sizeBytes = (int)sizeWords * 2;
            if (sizeWords < 3 || offset + sizeBytes > bytes.Length)
                yield break;
            yield return new WmfRecord(type, offset, sizeBytes);
            if (type == 0)
                yield break;
            offset += sizeBytes;
        }
    }

    private static byte[]? ExtractWmfcEmf(byte[] bytes)
    {
        var start = WmfHeaderOffset(bytes) + 18;
        var chunks = new List<byte[]>();
        var totalLength = 0;

        foreach (var record in WmfRecords(bytes, start))
        {
            if (record.Type != META.Escape || record.SizeBytes < 44)
                continue;

            var offset = record.Offset + 6;
            if (U16(bytes, offset) != WmfEscapeFunctionPrivate || Ascii4(bytes, offset + 4) != "WMFC")
                continue;

            var payloadStart = record.Offset + 44;
            var payloadEnd = record.Offset + record.SizeBytes;
            if (payloadStart >= payloadEnd || payloadEnd > bytes.Length)
                continue;

            var chunk = Slice(bytes, payloadStart, payloadEnd - payloadStart);
            chunks.Add(chunk);
            totalLength += chunk.Length;
        }

        if (totalLength < 44)
            return null;

        var emf = new byte[totalLength];
        var targetOffset = 0;
        foreach (var chunk in chunks)
        {
            Buffer.BlockCopy(chunk, 0, emf, targetOffset, chunk.Length);
            targetOffset += chunk.Length;
        }

        return U32(emf, 0) == EMR.Header && U32(emf, 40) == 0x464d4520 && U32(emf, 48) <= emf.Length ? emf : null;
    }

    private static int WmfHeaderOffset(byte[] bytes)
    {
        if (U32(bytes, 0) != PlaceableWmfKey)
            return 0;
        if (IsWmfHeaderAt(bytes, 22))
            return 22;
        return IsWmfHeaderAt(bytes, 24) ? 24 : 22;
    }

    private static bool IsWmfHeaderAt(byte[] bytes, int offset)
    {
        return offset + 18 <= bytes.Length
            && (U16(bytes, offset) == 1 || U16(bytes, offset) == 2)
            && U16(bytes, offset + 2) == 9;
    }

    private static bool ShouldMirrorPlaceableWmfVertically(byte[] bytes, int start, ViewBox viewBox)
    {
        (double X, double Y)? windowOrg = null;
        (double X, double Y)? windowExt = null;

        foreach (var record in WmfRecords(bytes, start))
        {
            var p = record.Offset + 6;
            if (record.Type == META.SetWindowOrg)
                windowOrg = (I16(bytes, p + 2), I16(bytes, p));
            else if (record.Type == META.SetWindowExt)
                windowExt = (I16(bytes, p + 2), I16(bytes, p));
            if (windowOrg is not null && windowExt is not null)
                return false;
        }

        return viewBox.Height > 0;
    }

    private static ViewBox NormalizeViewBox(ViewBox value)
    {
        var width = Math.Abs(value.Width);
        var height = Math.Abs(value.Height);
        return new ViewBox
        {
            X = value.Width < 0 ? value.X + value.Width : value.X,
            Y = value.Height < 0 ? value.Y + value.Height : value.Y,
            Width = width == 0 ? 1 : width,
            Height = height == 0 ? 1 : height,
        };
    }

    private static ViewBox? EmfHeaderViewBox(byte[] bytes)
    {
        if (bytes.Length < 88)
            return null;

        var frameLeft = I32(bytes, 24);
        var frameTop = I32(bytes, 28);
        var frameRight = I32(bytes, 32);
        var frameBottom = I32(bytes, 36);
        var deviceWidth = I32(bytes, 72);
        var deviceHeight = I32(bytes, 76);
        var millimetersWidth = I32(bytes, 80);
        var millimetersHeight = I32(bytes, 84);
        if (deviceWidth <= 0 || deviceHeight <= 0 || millimetersWidth <= 0 || millimetersHeight <= 0 || frameRight == frameLeft || frameBottom == frameTop)
            return null;

        var xScale = deviceWidth / (millimetersWidth * 100d);
        var yScale = deviceHeight / (millimetersHeight * 100d);
        return NormalizeViewBox(new ViewBox
        {
            X = frameLeft * xScale,
            Y = frameTop * yScale,
            Width = (frameRight - frameLeft) * xScale,
            Height = (frameBottom - frameTop) * yScale,
        });
    }

    private static DrawState CreateInitialState()
    {
        return new DrawState
        {
            Pen = new PenObject { Color = "#000000", Width = 1 },
            Brush = new BrushObject { Color = "#ffffff", None = true },
            Font = new FontObject { Family = "Arial", Height = 12, Weight = 400 },
            TextColor = "#000000",
            WindowExtX = 1,
            WindowExtY = 1,
            ViewportExtX = 1,
            ViewportExtY = 1,
            WorldTransform = IdentityTransform(),
            FillRule = "evenodd",
        };
    }

    private static DrawState CloneState(DrawState state)
    {
        return new DrawState
        {
            Pen = state.Pen,
            StyledPen = state.StyledPen,
            CosmeticPhase = state.CosmeticPhase,
            Brush = state.Brush,
            ResolvedBrushFill = state.ResolvedBrushFill,
            BackgroundMode = state.BackgroundMode,
            BackgroundColor = state.BackgroundColor,
            BrushOrgX = state.BrushOrgX,
            BrushOrgY = state.BrushOrgY,
            Font = state.Font,
            TextColor = state.TextColor,
            CurrentX = state.CurrentX,
            CurrentY = state.CurrentY,
            LogicalCurrentX = state.LogicalCurrentX,
            LogicalCurrentY = state.LogicalCurrentY,
            MapMode = state.MapMode,
            IsotropicDirty = state.IsotropicDirty,
            WindowOrgX = state.WindowOrgX,
            WindowOrgY = state.WindowOrgY,
            WindowExtX = state.WindowExtX,
            WindowExtY = state.WindowExtY,
            ViewportOrgX = state.ViewportOrgX,
            ViewportOrgY = state.ViewportOrgY,
            ViewportExtX = state.ViewportExtX,
            ViewportExtY = state.ViewportExtY,
            WorldTransform = state.WorldTransform,
            AdvancedCoordinates = state.AdvancedCoordinates,
            FillRule = state.FillRule,
            ClockwiseShapes = state.ClockwiseShapes,
            MiterLimit = state.MiterLimit,
            ActiveClipId = state.ActiveClipId,
            ActiveMaskId = state.ActiveMaskId,
            MetaMaskId = state.MetaMaskId,
            CurrentPath = state.CurrentPath is null ? null : new MetafilePath(state.CurrentPath),
            SelectedPath = state.SelectedPath is null ? null : new MetafilePath(state.SelectedPath),
            PathStartX = state.PathStartX,
            PathFigureClosed = state.PathFigureClosed,
            PathStartY = state.PathStartY,
            PathEndX = state.PathEndX,
            PathEndY = state.PathEndY,
        };
    }

    private static void RestoreRelativeState(DrawState target, Stack<DrawState> saved, int relative)
    {
        // EMF permits negative relative levels only. Invalid requests must not
        // consume snapshots; a valid restore destroys that level and newer ones.
        var count = -(long)relative;
        if (relative >= 0 || count > saved.Count) return;
        DrawState? restored = null;
        for (long index = 0; index < count; index++) restored = saved.Pop();
        RestoreState(target, restored);
    }

    private static void RestoreState(DrawState target, DrawState? source)
    {
        if (source is null)
            return;
        var restored = CloneState(source);
        target.Pen = restored.Pen;
        target.StyledPen = restored.StyledPen;
        target.CosmeticPhase = restored.CosmeticPhase;
        target.Brush = restored.Brush;
        target.ResolvedBrushFill = restored.ResolvedBrushFill;
        target.BackgroundMode = restored.BackgroundMode;
        target.BackgroundColor = restored.BackgroundColor;
        target.BrushOrgX = restored.BrushOrgX;
        target.BrushOrgY = restored.BrushOrgY;
        target.Font = restored.Font;
        target.TextColor = restored.TextColor;
        target.CurrentX = restored.CurrentX;
        target.CurrentY = restored.CurrentY;
        target.LogicalCurrentX = restored.LogicalCurrentX;
        target.LogicalCurrentY = restored.LogicalCurrentY;
        target.MapMode = restored.MapMode;
        target.IsotropicDirty = restored.IsotropicDirty;
        target.WindowOrgX = restored.WindowOrgX;
        target.WindowOrgY = restored.WindowOrgY;
        target.WindowExtX = restored.WindowExtX;
        target.WindowExtY = restored.WindowExtY;
        target.ViewportOrgX = restored.ViewportOrgX;
        target.ViewportOrgY = restored.ViewportOrgY;
        target.ViewportExtX = restored.ViewportExtX;
        target.ViewportExtY = restored.ViewportExtY;
        target.WorldTransform = restored.WorldTransform;
        target.AdvancedCoordinates = restored.AdvancedCoordinates;
        target.FillRule = restored.FillRule;
        target.ClockwiseShapes = restored.ClockwiseShapes;
        target.MiterLimit = restored.MiterLimit;
        target.ActiveClipId = restored.ActiveClipId;
        target.ActiveMaskId = restored.ActiveMaskId;
        target.MetaMaskId = restored.MetaMaskId;
        target.CurrentPath = restored.CurrentPath;
        target.PathStartX = restored.PathStartX;
        target.PathFigureClosed = restored.PathFigureClosed;
        target.SelectedPath = restored.SelectedPath;
        target.PathStartY = restored.PathStartY;
        target.PathEndX = restored.PathEndX;
        target.PathEndY = restored.PathEndY;
    }

    private static void SelectObject(DrawState state, MetafileObject? obj)
    {
        switch (obj)
        {
            case PenObject pen:
                state.Pen = pen;
                break;
            case BrushObject brush:
                state.Brush = brush;
                break;
            case FontObject font:
                state.Font = font;
                break;
        }
    }

    private static MetafileObject? EmfStockObject(uint index)
    {
        return index switch
        {
            0x80000000 => new BrushObject { Color = "#ffffff" },
            0x80000001 => new BrushObject { Color = "#c0c0c0" },
            0x80000002 => new BrushObject { Color = "#808080" },
            0x80000003 => new BrushObject { Color = "#404040" },
            0x80000004 => new BrushObject { Color = "#000000" },
            0x80000005 => new BrushObject { None = true },
            0x80000006 => new PenObject { Color = "#ffffff", Width = 1 },
            0x80000007 => new PenObject { Color = "#000000", Width = 1 },
            0x80000008 => new PenObject { None = true, Width = 1 },
            _ => null,
        };
    }

    private static FontObject ReadEmfFont(byte[] bytes, int offset, int size)
    {
        var height = Math.Abs(I32(bytes, offset));
        var weight = I32(bytes, offset + 16);
        var italic = offset + 20 < bytes.Length && bytes[offset + 20] != 0;
        var nameOffset = offset + 28;
        var maxChars = Math.Max(0, Math.Min(32, size - 28));
        var family = "Arial";
        if (maxChars > 0 && nameOffset + maxChars * 2 <= bytes.Length)
        {
            var chars = new List<byte>();
            for (var index = 0; index < maxChars * 2; index += 2)
            {
                if (bytes[nameOffset + index] == 0 && bytes[nameOffset + index + 1] == 0)
                    break;
                chars.Add(bytes[nameOffset + index]);
                chars.Add(bytes[nameOffset + index + 1]);
            }

            if (chars.Count > 0)
                family = Encoding.Unicode.GetString(chars.ToArray());
        }

        return new FontObject { Family = family, Height = height == 0 ? 12 : height, Weight = weight == 0 ? 400 : weight, Italic = italic };
    }

    private static (double X, double Y, double MmX, double MmY) EmfMappingDevice(byte[] bytes)
    {
        // Missing reference-device metrics cannot establish physical units.
        // Use a deterministic 96-DPI reference rather than host display settings.
        if (bytes.Length >= 88 && U32(bytes, 4) >= 88 && U32(bytes, 4) <= bytes.Length)
        {
            var x = I32(bytes, 72); var y = I32(bytes, 76); var mmX = I32(bytes, 80); var mmY = I32(bytes, 84);
            if (x > 0 && y > 0 && mmX > 0 && mmY > 0 && mmX <= int.MaxValue / 100 && mmY <= int.MaxValue / 100)
                return (x, y, mmX, mmY);
        }
        return (960, 960, 254, 254);
    }

    private static void SetEmfMapMode(DrawState state, int mode, (double X, double Y, double MmX, double MmY) device)
    {
        if (mode < 1 || mode > 8) return;
        if (mode == 8) { state.MapMode = mode; state.IsotropicDirty = false; return; }
        if (mode == 7 && state.MapMode == 7) return;
        state.MapMode = mode;
        state.IsotropicDirty = mode == 7;
        if (mode == 1)
        {
            state.WindowExtX = state.WindowExtY = state.ViewportExtX = state.ViewportExtY = 1;
            return;
        }
        var unitsPerMillimeter = mode switch { 3 => 100d, 4 => 1000d / 254, 5 => 10000d / 254, 6 => 14400d / 254, _ => 10d };
        state.WindowExtX = Math.Round(device.MmX * unitsPerMillimeter, MidpointRounding.AwayFromZero);
        state.WindowExtY = Math.Round(device.MmY * unitsPerMillimeter, MidpointRounding.AwayFromZero);
        state.ViewportExtX = device.X; state.ViewportExtY = -device.Y;
    }

    private static void SetEmfExtents(DrawState state, int x, int y, bool viewport)
    {
        if (state.MapMode < 7 || x == 0 || y == 0) return;
        if (viewport ? state.ViewportExtX == x && state.ViewportExtY == y : state.WindowExtX == x && state.WindowExtY == y) return;
        if (viewport) { state.ViewportExtX = x; state.ViewportExtY = y; }
        else { state.WindowExtX = x; state.WindowExtY = y; }
        state.IsotropicDirty = state.MapMode == 7;
    }

    private static bool UsesEmfMapping(uint type) => type is
        EMR.SetPixelV or EMR.LineTo or EMR.PolylineTo or EMR.PolylineTo16 or EMR.PolyBezier or EMR.PolyBezier16
        or EMR.PolyBezierTo or EMR.PolyBezierTo16 or EMR.PolyDraw or EMR.PolyDraw16
        or EMR.Rectangle or EMR.Ellipse or EMR.RoundRect or EMR.AngleArc or EMR.Arc or EMR.Chord or EMR.Pie or EMR.ArcTo
        or EMR.Polygon or EMR.Polygon16 or EMR.Polyline or EMR.Polyline16
        or EMR.PolyPolygon or EMR.PolyPolygon16 or EMR.PolyPolyline or EMR.PolyPolyline16
        or EMR.WidenPath or EMR.FillPath or EMR.StrokePath or EMR.StrokeAndFillPath or EMR.ExtTextOutW or EMR.StretchDiBits
        or EMR.IntersectClipRect or EMR.ExcludeClipRect or EMR.OffsetClipRgn;

    private static void PrepareEmfMapping(DrawState state)
    {
        // GDI keeps requested isotropic extents until mapping is actually used.
        // MoveTo, path brackets, Save/Restore and subsequent setters do not resolve it.
        if (state.MapMode != 7 || !state.IsotropicDirty) return;
        AdjustIsotropicExtents(state);
        state.IsotropicDirty = false;
    }

    private static void AdjustIsotropicExtents(DrawState state)
    {
        var xScale = NativeAbsoluteExtent(state.ViewportExtX) / NativeAbsoluteExtent(state.WindowExtX);
        var yScale = NativeAbsoluteExtent(state.ViewportExtY) / NativeAbsoluteExtent(state.WindowExtY);
        if (xScale > yScale)
            state.ViewportExtX = RoundedIsotropicExtent(state.ViewportExtX, NativeAbsoluteExtent(state.WindowExtX) * yScale);
        else if (yScale > xScale)
            state.ViewportExtY = RoundedIsotropicExtent(state.ViewportExtY, NativeAbsoluteExtent(state.WindowExtY) * xScale);
    }

    // GDI's extent arithmetic is signed 32-bit, including abs(INT_MIN).
    private static double NativeAbsoluteExtent(double value) => value == int.MinValue ? int.MinValue : Math.Abs(value);
    private static int RoundedIsotropicExtent(double original, double value)
        => unchecked(Math.Sign(original) * (int)(long)Math.Round(value, MidpointRounding.AwayFromZero));

    private static void ScaleEmfExtents(DrawState state, int xNum, int xDen, int yNum, int yDen, bool viewport)
    {
        if (state.MapMode < 7) return;
        if (!TryScaleExtent(viewport ? state.ViewportExtX : state.WindowExtX, xNum, xDen, out var x)
            || !TryScaleExtent(viewport ? state.ViewportExtY : state.WindowExtY, yNum, yDen, out var y)) return;
        SetEmfExtents(state, x, y, viewport);
        // Unlike an unchanged setter, a successful scale call invalidates mapping.
        state.IsotropicDirty = state.MapMode == 7;
    }

    private static bool TryScaleExtent(double extent, int numerator, int denominator, out int scaled)
    {
        scaled = 0;
        if (denominator == 0) return false;
        var product = unchecked((int)extent * numerator);
        // Native GDI wraps the product before division, truncates toward zero,
        // and rejects zero results and signed division overflow atomically.
        var quotient = (long)product / denominator;
        if (quotient == 0 || quotient < int.MinValue || quotient > int.MaxValue) return false;
        scaled = (int)quotient;
        return true;
    }

    private static int ScaledPenWidth(DrawState state, int width)
    {
        var scale = Math.Abs(state.ViewportExtX / (double)(state.WindowExtX == 0 ? 1 : state.WindowExtX));
        return Math.Max(1, (int)Math.Round(Math.Abs(width) * (scale == 0 ? 1 : scale)));
    }

    private static bool TryReadGeometricDashes(byte[] bytes, EmfRecord record, uint style, double width, DrawState state, out double[]? dashes)
    {
        dashes = null;
        var lineStyle = style & 0xf;
        var count = U32(bytes, record.Offset + 48);
        if (lineStyle > 7 || (lineStyle != 7 && count != 0)) return false;
        if (lineStyle is >= 1 and <= 4)
        {
            // Native geometric pattern units are pen widths. Cosmetic pens use
            // different device patterns and opaque-gap rules, not these arrays.
            var units = lineStyle switch { 1 => new[] { 3, 1 }, 2 => new[] { 1, 1 }, 3 => new[] { 3, 1, 1, 1 }, _ => new[] { 3, 1, 1, 1, 1, 1 } };
            // For standard styles GDI includes the end caps in each dash's
            // nominal length. SVG adds caps outside its dash segment instead.
            var projectingCaps = (style & 0xf00) is 0 or 0x100;
            dashes = units.Select((unit, index) => (unit + (projectingCaps ? (index % 2 == 0 ? -1 : 1) : 0)) * width).ToArray();
        }
        else if (lineStyle == 7)
        {
            if (count == 0 || count > 16 || count > (record.Size - 52) / 4) return false;
            var entries = new double[count];
            ulong total = 0;
            var scale = Math.Abs(state.ViewportExtX / (double)(state.WindowExtX == 0 ? 1 : state.WindowExtX));
            for (var index = 0; index < count; index++)
            {
                var entry = U32(bytes, record.Offset + 52 + index * 4);
                total += entry;
                entries[index] = entry * (scale == 0 ? 1 : scale);
            }
            // GDI rejects an empty cycle and signed-32-bit cycle overflow.
            if (total == 0 || total > int.MaxValue) return false;
            // SVG and GDI both reverse ink/gap roles on every odd-count cycle.
            dashes = entries;
        }
        return true;
    }

    private static double[]? CosmeticPattern(uint style) => style switch
    {
        1 => new double[] { 18, 6 }, 2 => new double[] { 3, 3 },
        3 => new double[] { 9, 6, 3, 6 }, 4 => new double[] { 9, 3, 3, 3, 3, 3 }, _ => null,
    };

    private static bool TryReadCosmeticDashes(byte[] bytes, EmfRecord record, uint style, out double[]? dashes)
    {
        var lineStyle = style & 0xf;
        var count = U32(bytes, record.Offset + 48);
        dashes = lineStyle == 8 ? new double[] { 1, 1 } : CosmeticPattern(lineStyle);
        if (lineStyle != 7) return count == 0;
        if (count == 0 || count > 16 || count > (record.Size - 52) / 4) return false;
        dashes = new double[count];
        ulong total = 0;
        for (var index = 0; index < count; index++)
        {
            var value = U32(bytes, record.Offset + 52 + index * 4);
            if (value == 0) return false;
            total += value;
            dashes[index] = value * 3d; // Cosmetic style units are three device pixels.
        }
        return total <= 0x3fff;
    }

    private static void ApplyCosmeticGapBackground(List<string> elements, int firstElement, DrawState state)
    {
        // SetBkMode affects CreatePen gaps, but never ExtCreatePen gaps.
        if (!UsesNativeCosmeticDashes(state) || !state.Pen.OpaqueDashGaps || state.BackgroundMode != 2) return;
        var stroke = StrokeAttrs(state);
        for (var index = firstElement; index < elements.Count; index++)
        {
            var element = elements[index];
            if (!element.Contains(stroke)) continue;
            var fillAt = element.IndexOf(" fill=\"", StringComparison.Ordinal);
            var outline = fillAt < 0 ? element : element.Substring(0, fillAt + 7) + "none" + element.Substring(element.IndexOf('"', fillAt + 7));
            // Fill once, then opaque outline, then foreground dashes. Filling
            // after the gap stroke would erase the inner half on closed shapes.
            var fill = element.Replace(stroke, "stroke=\"none\"");
            var background = outline.Replace(stroke, $"stroke=\"{state.BackgroundColor}\" stroke-width=\"1\" shape-rendering=\"crispEdges\"");
            elements[index] = $"<g>{fill}{background}{outline}</g>";
        }
    }

    private static (double X, double Y) TransformPoint(DrawState state, double x, double y)
    {
        // GDI maps world to page space first, then page to device space.
        var world = TransformPointWithTransform(state.WorldTransform, x, y);
        return (state.ViewportOrgX + (world.X - state.WindowOrgX) * state.ViewportExtX / (state.WindowExtX == 0 ? 1 : state.WindowExtX),
            state.ViewportOrgY + (world.Y - state.WindowOrgY) * state.ViewportExtY / (state.WindowExtY == 0 ? 1 : state.WindowExtY));
    }

    private static (double X, double Y) TransformPointWithTransform(Transform transform, double x, double y)
    {
        return (x * transform.M11 + y * transform.M21 + transform.Dx, x * transform.M12 + y * transform.M22 + transform.Dy);
    }

    private static void DrawAngleArc(double cx, double cy, uint radius, double startDegrees, double sweepDegrees, DrawState state, List<string> elements)
    {
        // Bound expansion of hostile FLOAT sweep values, without dropping ordinary
        // repeated turns (which matter for recorded path winding).
        if (double.IsNaN(startDegrees) || double.IsInfinity(startDegrees) || double.IsNaN(sweepDegrees) || double.IsInfinity(sweepDegrees) || Math.Abs(sweepDegrees) > 4096 * 90)
            return;
        var angle = -(startDegrees % 360) * Math.PI / 180;
        var sweep = -sweepDegrees * Math.PI / 180;
        (double X, double Y) Map(double a) => TransformPoint(state, cx + radius * Math.Cos(a), cy + radius * Math.Sin(a));
        string Point(double x, double y) { var p = TransformPoint(state, x, y); return $"{Number(p.X)} {Number(p.Y)}"; }
        var start = Map(angle);
        (double X,double Y)[]? native=null;
        if((state.Pen.CosmeticDashes||state.CurrentPath is not null)&&NativeAngleArcBuilder.TryBuild(cx,cy,radius,(float)startDegrees,(float)sweepDegrees,
            (x,y)=>NativeDevicePoint(TransformPoint(state,x,y),state,true),out var controls))native=controls;
        var path = state.CurrentPath ?? new MetafilePath();
        if (state.CurrentPath is null) AppendNativePoint(path,"M",(state.CurrentX,state.CurrentY),state,true);
        else EnsurePathPosition(state);
        if(native is not null)path.NativePoints[path.Count]=native[0];
        path.Add($"L {Number(start.X)} {Number(start.Y)}");
        var segments = radius == 0 ? 0 : (int)Math.Ceiling(Math.Abs(sweepDegrees) / 90);
        var step = segments == 0 ? 0 : sweep / segments;
        for (var index = 0; index < segments; index++)
        {
            var a = angle + index * step; var b = a + step; var k = 4.0 / 3 * Math.Tan(step / 4);
            if(native is not null)path.NativeCubics[path.Count]=index==0?native.Skip(1).SelectMany(p=>new[]{p.X,p.Y}).ToArray():Array.Empty<double>();
            path.Add($"C {Point(cx + radius * (Math.Cos(a) - k * Math.Sin(a)), cy + radius * (Math.Sin(a) + k * Math.Cos(a)))} {Point(cx + radius * (Math.Cos(b) + k * Math.Sin(b)), cy + radius * (Math.Sin(b) - k * Math.Cos(b)))} {Point(cx + radius * Math.Cos(b), cy + radius * Math.Sin(b))}");
        }
        if(native is not null&&segments==0)
        {
            path.NativeCubics[path.Count]=native.Skip(1).SelectMany(p=>new[]{p.X,p.Y}).ToArray();
            var point=Point(cx+radius*Math.Cos(angle),cy+radius*Math.Sin(angle));path.Add($"C {point} {point} {point}");
        }
        var end = Map(angle + sweep);
        state.LogicalCurrentX = cx + radius * Math.Cos(angle + sweep);
        state.LogicalCurrentY = cy + radius * Math.Sin(angle + sweep);
        if(native is not null&&TrySetNativeCurrentPoint(state,native[native.Length-1]))end=TransformPoint(state,state.LogicalCurrentX,state.LogicalCurrentY);
        state.CurrentX = end.X;state.CurrentY = end.Y;
        if (state.CurrentPath is null) elements.Add(PathElement(path, state, PathPaintMode.Stroke, true));
        else
        {
            state.PathFigureClosed = false;
            state.PathEndX = end.X;
            state.PathEndY = end.Y;
        }
    }

    private static bool TrySetNativeCurrentPoint(DrawState state,(double X,double Y) point)
    {
        var origin=TransformPoint(state,0,0);var xAxis=TransformPoint(state,1,0);var yAxis=TransformPoint(state,0,1);
        var ax=xAxis.X-origin.X;var ay=xAxis.Y-origin.Y;var bx=yAxis.X-origin.X;var by=yAxis.Y-origin.Y;var det=ax*by-ay*bx;
        if(det==0)return false;
        // NativeDevicePoint rounds the linear part and translation separately.
        // Invert that rounded translation so the next record can map and
        // quantize this current point again without shifting it by one FIX unit.
        var nativeOrigin=NativeDevicePoint(origin,state,true);
        var dx=point.X-nativeOrigin.X;var dy=point.Y-nativeOrigin.Y;
        state.LogicalCurrentX=(dx*by-dy*bx)/det;state.LogicalCurrentY=(ax*dy-ay*dx)/det;return true;
    }

    private static void DrawArc(uint type, double x1, double y1, double x2, double y2, double sx, double sy, double ex, double ey, DrawState state, List<string> elements, bool transformPoints)
    {
        var left = Math.Min(x1, x2);var right = Math.Max(x1, x2);var top = Math.Min(y1, y2);var bottom = Math.Max(y1, y2);
        var rx = (right - left) / 2;var ry = (bottom - top) / 2;
        if (rx == 0 || ry == 0) return;
        var cx = (left + right) / 2;var cy = (top + bottom) / 2;
        var angle = Math.Atan2((sy - cy) / ry, (sx - cx) / rx);
        var endAngle = Math.Atan2((ey - cy) / ry, (ex - cx) / rx);
        var sweep = endAngle - angle;
        if (Math.Abs(sweep) < 1e-12) sweep = state.ClockwiseShapes ? Math.PI * 2 : -Math.PI * 2;
        else if (state.ClockwiseShapes) { while (sweep <= 0) sweep += Math.PI * 2; }
        else { while (sweep >= 0) sweep -= Math.PI * 2; }
        (double X, double Y) Map(double x, double y)=>transformPoints ? TransformPoint(state, x, y) : (x, y);
        string Point(double x, double y) {var point = Map(x, y);return $"{Number(point.X)} {Number(point.Y)}";}
        var start = Map(cx + rx * Math.Cos(angle), cy + ry * Math.Sin(angle));
        var to = type == EMR.ArcTo;var closed = type == EMR.Chord || type == EMR.Pie;
        (double X,double Y)[]? native=null;
        if(transformPoints&&(state.Pen.CosmeticDashes||state.CurrentPath is not null)&&NativeArcBuilder.TryBuild(left,top,right,bottom,sx,sy,ex,ey,state.ClockwiseShapes,
            (x,y)=>NativeDevicePoint(Map(x,y),state,true),out var controls))native=controls;
        var path = state.CurrentPath ?? new MetafilePath();
        if (to)
        {
            if (state.CurrentPath is null) AppendNativePoint(path,"M",(state.CurrentX,state.CurrentY),state,true);
            else EnsurePathPosition(state);
            if(native is not null)path.NativePoints[path.Count]=native[0];
            path.Add($"L {Number(start.X)} {Number(start.Y)}");
        }
        else
        {
            if(native is not null)path.NativePoints[path.Count]=native[0];
            path.Add($"M {Number(start.X)} {Number(start.Y)}");
            if (state.CurrentPath is not null) {state.PathStartX = start.X;state.PathStartY = start.Y;}
        }
        var segments = Math.Max(1, (int)Math.Ceiling(Math.Abs(sweep) / (Math.PI / 2) - 1e-12));
        var step = sweep / segments;
        for (var index = 0; index < segments; index++)
        {
            var a = angle + index * step;var b = a + step;var k = 4.0 / 3 * Math.Tan(step / 4);
            // Preserve legacy SVG fill/clip strings. The first legacy cubic
            // carries the complete native quadrant sequence; later legacy
            // cubics are empty native expansions, not repeated strokes.
            if(native is not null)path.NativeCubics[path.Count]=index==0?native.Skip(1).SelectMany(p=>new[]{p.X,p.Y}).ToArray():Array.Empty<double>();
            path.Add($"C {Point(cx + rx * (Math.Cos(a) - k * Math.Sin(a)), cy + ry * (Math.Sin(a) + k * Math.Cos(a)))} {Point(cx + rx * (Math.Cos(b) + k * Math.Sin(b)), cy + ry * (Math.Sin(b) - k * Math.Cos(b)))} {Point(cx + rx * Math.Cos(b), cy + ry * Math.Sin(b))}");
        }
        if (type == EMR.Pie) {if(native is not null)path.NativePoints[path.Count]=NativeDevicePoint(Map(cx,cy),state,true);path.Add($"L {Point(cx, cy)}");}
        if (closed) path.Add("Z");
        var end = Map(cx + rx * Math.Cos(endAngle), cy + ry * Math.Sin(endAngle));
        if (to)
        {
            state.LogicalCurrentX = cx + rx * Math.Cos(endAngle);state.LogicalCurrentY = cy + ry * Math.Sin(endAngle);
            // Retain the native fixed endpoint for a subsequent LineTo.
            if(native is not null&&TrySetNativeCurrentPoint(state,native[native.Length-1]))end=TransformPoint(state,state.LogicalCurrentX,state.LogicalCurrentY);
            state.CurrentX = end.X;state.CurrentY = end.Y;
        }
        if (state.CurrentPath is null)
        {
            var styled=state.StyledPen;
            elements.Add(PathElement(path, state, closed ? PathPaintMode.Paint : PathPaintMode.Stroke, to));
            if(!to)state.StyledPen=styled;
        }
        else
        {
            state.PathFigureClosed = closed;
            state.PathEndX = closed ? state.PathStartX : end.X;state.PathEndY = closed ? state.PathStartY : end.Y;
        }
    }

    private static void DrawRoundRect(double x1, double y1, double x2, double y2, double cornerWidth, double cornerHeight, DrawState state, List<string> elements, bool transformPoints)
    {
        var left = Math.Min(x1, x2);var right = Math.Max(x1, x2);var top = Math.Min(y1, y2);var bottom = Math.Max(y1, y2);
        var rx = Math.Min(Math.Abs(cornerWidth), right - left) / 2;
        var ry = Math.Min(Math.Abs(cornerHeight), bottom - top) / 2;
        if (rx == 0 || ry == 0) rx = ry = 0;
        (double X, double Y) Map(double x, double y)
        {
            if (state.ClockwiseShapes) y = top + bottom - y;
            return transformPoints ? TransformPoint(state, x, y) : (x, y);
        }
        string Point(double x, double y) { var point = Map(x, y);return $"{Number(point.X)} {Number(point.Y)}"; }
        MetafilePath? nativeGeometry=null;
        if(transformPoints&&(state.Pen.CosmeticDashes||state.CurrentPath is not null)&&right>left&&bottom>top&&NativeRoundRectBuilder.TryBuild(NativeConstructionCorners(new[]{
            NativeDevicePoint(Map(left,top),state,true),NativeDevicePoint(Map(right,top),state,true),NativeDevicePoint(Map(left,bottom),state,true)},state,rx!=0&&ry!=0),
            Math.Min(Math.Abs(cornerWidth)/(right-left),1),Math.Min(Math.Abs(cornerHeight)/(bottom-top),1),out var nativeControls))
        {
            var native=new MetafilePath();var nativeStart=nativeControls[0];
            void PointAt(int index,string command){var p=nativeControls[index];native.NativePoints[native.Count]=p;native.Add($"{command} {Number(p.X)} {Number(p.Y)}");}
            PointAt(0,"M");
            if(nativeControls.Length==4){for(var i=1;i<4;i++)PointAt(i,"L");}
            else for(var i=1;i<16;)
            {
                if(i%4==0){PointAt(i,"L");i++;continue;}
                var a=nativeControls[i];var b=nativeControls[i+1];var c=nativeControls[i+2];native.NativeCubics[native.Count]=new[]{a.X,a.Y,b.X,b.Y,c.X,c.Y};
                native.Add($"C {Number(a.X)} {Number(a.Y)} {Number(b.X)} {Number(b.Y)} {Number(c.X)} {Number(c.Y)}");i+=3;
            }
            native.Add("Z");
            if(state.Pen.CosmeticDashes)
            {
                if(state.CurrentPath is null)elements.Add(PathElement(native,state,PathPaintMode.Paint));
                else {state.CurrentPath.AddRange(native);state.PathFigureClosed=true;state.PathStartX=state.PathEndX=nativeStart.X;state.PathStartY=state.PathEndY=nativeStart.Y;}
                return;
            }
            nativeGeometry=native;
        }
        var start = Map(right, top + ry);
        var path = new MetafilePath { $"M {Number(start.X)} {Number(start.Y)}" };
        if (rx == 0)
            path.AddRange(new[] { $"L {Point(left, top)}", $"L {Point(left, bottom)}", $"L {Point(right, bottom)}" });
        else
        {
            const double kappa = 0.5522847498307936;
            var kx = rx * kappa;var ky = ry * kappa;
            path.Add($"C {Point(right, top + ry - ky)} {Point(right - rx + kx, top)} {Point(right - rx, top)}");
            path.Add($"L {Point(left + rx, top)}");
            path.Add($"C {Point(left + rx - kx, top)} {Point(left, top + ry - ky)} {Point(left, top + ry)}");
            path.Add($"L {Point(left, bottom - ry)}");
            path.Add($"C {Point(left, bottom - ry + ky)} {Point(left + rx - kx, bottom)} {Point(left + rx, bottom)}");
            path.Add($"L {Point(right - rx, bottom)}");
            path.Add($"C {Point(right - rx + kx, bottom)} {Point(right, bottom - ry + ky)} {Point(right, bottom - ry)}");
        }
        path.Add("Z");
        PreserveNativeShapeMetadata(path,nativeGeometry);
        if (state.CurrentPath is null) elements.Add(PathElement(path, state, PathPaintMode.Paint));
        else
        {
            state.CurrentPath.AddRange(path);state.PathFigureClosed = true;
            state.PathStartX = state.PathEndX = start.X;state.PathStartY = state.PathEndY = start.Y;
        }
    }

    private static void AppendEmfShapePath(byte[] bytes, int offset, bool ellipse, DrawState state)
    {
        state.CurrentPath!.AddRange(EmfShapePath(bytes, offset, ellipse, state, out var start));
        state.PathFigureClosed = true;
        state.PathStartX = state.PathEndX = start.X;
        state.PathStartY = state.PathEndY = start.Y;
    }

    private static MetafilePath EmfShapePath(byte[] bytes, int offset, bool ellipse, DrawState state, out (double X, double Y) start)
    {
        // EMF records already carry inclusive bounds: GDI's recorder adjusts
        // GM_COMPATIBLE right/bottom edges before writing these records.
        double left = Math.Min(I32(bytes, offset), I32(bytes, offset + 8));
        double right = Math.Max(I32(bytes, offset), I32(bytes, offset + 8));
        double top = Math.Min(I32(bytes, offset + 4), I32(bytes, offset + 12));
        double bottom = Math.Max(I32(bytes, offset + 4), I32(bytes, offset + 12));
        MetafilePath? nativeGeometry=null;
        if(ellipse&&(state.Pen.CosmeticDashes||state.CurrentPath is not null)&&NativeEllipseBuilder.TryBuild(NativeConstructionCorners(new[]{
            NativeDevicePoint(TransformPoint(state,left,state.ClockwiseShapes?bottom:top),state,true),
            NativeDevicePoint(TransformPoint(state,right,state.ClockwiseShapes?bottom:top),state,true),
            NativeDevicePoint(TransformPoint(state,left,state.ClockwiseShapes?top:bottom),state,true)},state,true),out var controls))
        {
            var native=new MetafilePath();start=controls[0];
            native.NativePoints[0]=start;native.Add($"M {Number(start.X)} {Number(start.Y)}");
            for(var i=1;i<controls.Length;i+=3)
            {
                var a=controls[i];var b=controls[i+1];var c=controls[i+2];
                native.NativeCubics[native.Count]=new[]{a.X,a.Y,b.X,b.Y,c.X,c.Y};
                native.Add($"C {Number(a.X)} {Number(a.Y)} {Number(b.X)} {Number(b.Y)} {Number(c.X)} {Number(c.Y)}");
            }
            native.Add("Z");if(state.Pen.CosmeticDashes)return native;nativeGeometry=native;
        }
        var path = new MetafilePath();
        string Point(double x, double y)
        {
            var point = TransformPoint(state, x, y);
            return $"{Number(point.X)} {Number(point.Y)}";
        }
        start = TransformPoint(state, right, ellipse ? (top + bottom) / 2 : state.ClockwiseShapes ? bottom : top);
        path.Add($"M {Number(start.X)} {Number(start.Y)}");
        if (!ellipse)
        {
            if (state.ClockwiseShapes)
            {
                path.Add($"L {Point(left, bottom)}");path.Add($"L {Point(left, top)}");path.Add($"L {Point(right, top)}");
            }
            else
            {
                path.Add($"L {Point(left, top)}");path.Add($"L {Point(left, bottom)}");path.Add($"L {Point(right, bottom)}");
            }
        }
        else
        {
            const double kappa = 0.5522847498307936;
            var cx = (left + right) / 2;var cy = (top + bottom) / 2;
            var rx = (right - left) / 2;var ry = (bottom - top) / 2;
            var sign = state.ClockwiseShapes ? 1 : -1;
            var vertices = new[] { (X: 1, Y: 0), (X: 0, Y: sign), (X: -1, Y: 0), (X: 0, Y: -sign), (X: 1, Y: 0) };
            for (var index = 0; index < 4; index++)
            {
                var a = vertices[index];var b = vertices[index + 1];
                path.Add($"C {Point(cx + rx * (a.X - kappa * a.Y * sign), cy + ry * (a.Y + kappa * a.X * sign))} {Point(cx + rx * (b.X + kappa * b.Y * sign), cy + ry * (b.Y - kappa * b.X * sign))} {Point(cx + rx * b.X, cy + ry * b.Y)}");
            }
        }
        path.Add("Z");
        PreserveNativeShapeMetadata(path,nativeGeometry);
        return path;
    }

    private static (double X,double Y)[] NativeConstructionCorners((double X,double Y)[] corners,DrawState state,bool curved)
    {
        // GDI outsets integer-device curved paths by a quarter pixel when
        // constructed with NULL_PEN. Freeze this at construction time, not
        // when a later StrokePath selects its cosmetic pen. Fractional corners
        // and sharp (zero-radius) rectangles do not receive this device outset.
        if(!curved||!state.Pen.None||state.CurrentPath is null)return corners;
        if(corners.Any(p=>p.X!=Math.Truncate(p.X)||p.Y!=Math.Truncate(p.Y)))return corners;
        var lt=corners[0];var rt=corners[1];var lb=corners[2];
        var sx=Math.Sign(rt.X-lt.X);if(sx==0)sx=-Math.Sign(lb.X-lt.X);
        var sy=Math.Sign(lb.Y-lt.Y);if(sy==0)sy=-Math.Sign(rt.Y-lt.Y);
        var x=sx*.25;var y=sy*.25;
        return new[]{(lt.X-x,lt.Y-y),(rt.X+x,rt.Y-y),(lb.X-x,lb.Y+y)};
    }

    private static void PreserveNativeShapeMetadata(MetafilePath path,MetafilePath? native)
    {
        // Keep legacy SVG fill/clip geometry intact while freezing the actual
        // native stroke controls even if no cosmetic pen is selected yet.
        if(native is null||native.Count!=path.Count)return;
        foreach(var p in native.NativePoints)path.NativePoints[p.Key]=p.Value;
        foreach(var c in native.NativeCubics)path.NativeCubics[c.Key]=c.Value;
    }

    private static (double Left, double Top, double Right, double Bottom) TransformRect(DrawState state, int left, int top, int right, int bottom)
    {
        var a = TransformPoint(state, left, top);
        var b = TransformPoint(state, right, bottom);
        return (a.X, a.Y, b.X, b.Y);
    }

    private static Transform IdentityTransform()
    {
        return new Transform { M11 = 1, M22 = 1 };
    }

    private static Transform ReadTransform(byte[] bytes, int offset)
    {
        return new Transform { M11 = F32(bytes, offset), M12 = F32(bytes, offset + 4), M21 = F32(bytes, offset + 8), M22 = F32(bytes, offset + 12), Dx = F32(bytes, offset + 16), Dy = F32(bytes, offset + 20) };
    }

    private static Transform ModifyWorldTransform(Transform current, Transform value, uint mode)
    {
        // IDENTITY ignores Xform; native GDI rejects singular SET/multipliers.
        if (mode != 1 && IsSingularTransform(value)) return current;
        return mode switch
        {
            1 => IdentityTransform(),
            2 => MultiplyTransform(value, current),
            3 => MultiplyTransform(current, value),
            4 => value,
            _ => current,
        };
    }

    private static Transform MultiplyTransform(Transform a, Transform b)
    {
        return new Transform
        {
            M11 = a.M11 * b.M11 + a.M12 * b.M21,
            M12 = a.M11 * b.M12 + a.M12 * b.M22,
            M21 = a.M21 * b.M11 + a.M22 * b.M21,
            M22 = a.M21 * b.M12 + a.M22 * b.M22,
            Dx = a.Dx * b.M11 + a.Dy * b.M21 + b.Dx,
            Dy = a.Dx * b.M12 + a.Dy * b.M22 + b.Dy,
        };
    }

    private static bool IsSingularTransform(Transform value)
    {
        return value.M11 * value.M22 - value.M12 * value.M21 == 0;
    }

    private static List<(double X, double Y)> MapPoints(IEnumerable<(double X, double Y)> points, DrawState state)
    {
        var result = new List<(double X, double Y)>();
        foreach (var point in points)
            result.Add(TransformPoint(state, point.X, point.Y));
        return result;
    }

    private static void ResetPathConstruction(DrawState state)
    {
        state.CurrentPath = null;
        state.PathFigureClosed = false;
        state.PathStartX = state.PathStartY = state.PathEndX = state.PathEndY = null;
    }

    private static void EnsurePathPosition(DrawState state)
    {
        if (state.CurrentPath is not null && (state.PathFigureClosed || state.PathEndX != state.CurrentX || state.PathEndY != state.CurrentY))
        {
            AppendNativePoint(state.CurrentPath,"M",(state.CurrentX,state.CurrentY),state,HasFractionalCurrentPoint(state));
            state.PathStartX = state.CurrentX;
            state.PathFigureClosed = false;
            state.PathStartY = state.CurrentY;
        }
    }

    private static void DrawEmfPointCurve(byte[] bytes, EmfRecord record, DrawState state, List<string> elements)
    {
        var line = record.Type == EMR.PolylineTo || record.Type == EMR.PolylineTo16;
        var to = line || record.Type == EMR.PolyBezierTo || record.Type == EMR.PolyBezierTo16;
        var shortPoints = record.Type == EMR.PolylineTo16 || record.Type == EMR.PolyBezier16 || record.Type == EMR.PolyBezierTo16;
        var logical = ReadEmfPointArray32(bytes, record, shortPoints);
        var points = MapPoints(logical, state);
        if (line ? points.Count < 1 : to ? points.Count < 3 || points.Count % 3 != 0 : points.Count < 4 || (points.Count - 1) % 3 != 0) return;
        var path = state.CurrentPath ?? new MetafilePath();
        if (to)
        {
            if (state.CurrentPath is null) AppendNativePoint(path,"M",(state.CurrentX,state.CurrentY),state,HasFractionalCurrentPoint(state));
            else EnsurePathPosition(state);
        }
        else
        {
            AppendNativePoint(path,"M",points[0],state);
            if (state.CurrentPath is not null) { state.PathStartX = points[0].X; state.PathStartY = points[0].Y; state.PathFigureClosed = false; }
        }
        for (var index = to ? 0 : 1; index < points.Count; index += line ? 1 : 3)
            if (line) AppendNativePoint(path,"L",points[index],state);
            else AppendNativeCubic(path,points[index],points[index+1],points[index+2],state);
        var end = points[points.Count - 1];
        if (to) { state.CurrentX = end.X; state.CurrentY = end.Y; state.LogicalCurrentX = logical[logical.Count - 1].X; state.LogicalCurrentY = logical[logical.Count - 1].Y; }
        if (state.CurrentPath is not null) { state.PathEndX = end.X; state.PathEndY = end.Y; }
        else elements.Add(PathElement(path, state, PathPaintMode.Stroke, to));
    }

    private static void DrawEmfPolyDraw(DrawState state, byte[] bytes, EmfRecord record, List<string> elements)
    {
        if (record.Size < 28) return;
        var count = U32(bytes, record.Offset + 24);
        var shortPoints = record.Type == EMR.PolyDraw16;
        var pointSize = shortPoints ? 4 : 8;
        if (count == 0 || count > (record.Size - 28) / (pointSize + 1)) return;
        var typesOffset = record.Offset + 28 + (int)count * pointSize;
        // Validate every command before painting or changing the DC position.
        for (var index = 0; index < count; index++)
        {
            var type = bytes[typesOffset + index];
            if (type == PolyDrawTypeMoveTo || type == PolyDrawTypeLineTo || type == (PolyDrawTypeLineTo | PolyDrawTypeCloseFigure)) continue;
            if (type != PolyDrawTypeBezierTo || index + 2 >= count || bytes[typesOffset + index + 1] != PolyDrawTypeBezierTo ||
                (bytes[typesOffset + index + 2] != PolyDrawTypeBezierTo && bytes[typesOffset + index + 2] != (PolyDrawTypeBezierTo | PolyDrawTypeCloseFigure))) return;
            index += 2;
        }
        var logical = ReadEmfPointArray32(bytes, record, shortPoints);
        var mapped = MapPoints(logical, state);
        var path = state.CurrentPath ?? new MetafilePath();
        if (bytes[typesOffset] != PolyDrawTypeMoveTo)
        {
            if (state.CurrentPath is not null) EnsurePathPosition(state);
            else { AppendNativePoint(path,"M",(state.CurrentX,state.CurrentY),state,HasFractionalCurrentPoint(state)); state.PathStartX = state.CurrentX; state.PathStartY = state.CurrentY; state.PathFigureClosed = false; }
        }
        for (var index = 0; index < mapped.Count; index++)
        {
            var type = bytes[typesOffset + index] & ~PolyDrawTypeCloseFigure;
            if (type != PolyDrawTypeMoveTo && state.PathFigureClosed)
            {
                AppendNativePoint(path,"M",(state.CurrentX,state.CurrentY),state,HasFractionalCurrentPoint(state));
                state.PathStartX = state.CurrentX;
                state.PathStartY = state.CurrentY;
                state.PathFigureClosed = false;
            }
            if (type == PolyDrawTypeMoveTo)
            {
                state.PathFigureClosed = false;
                AppendNativePoint(path,"M",mapped[index],state);
                state.PathStartX = mapped[index].X;
                state.PathStartY = mapped[index].Y;
            }
            else if (type == PolyDrawTypeLineTo)
                AppendNativePoint(path,"L",mapped[index],state);
            else
            {
                AppendNativeCubic(path,mapped[index],mapped[index+1],mapped[index+2],state);
                index += 2;
            }
            state.PathEndX = state.CurrentX = mapped[index].X;
            state.PathEndY = state.CurrentY = mapped[index].Y;
            state.LogicalCurrentX = logical[index].X;
            state.LogicalCurrentY = logical[index].Y;
            if ((bytes[typesOffset + index] & PolyDrawTypeCloseFigure) != 0)
            {
                path.Add("Z");
                state.PathFigureClosed = true;
                // Windows GDI closes the figure without moving the DC current
                // position back from the supplied endpoint (verified natively).
                state.PathEndX = state.PathStartX;
                state.PathEndY = state.PathStartY;
            }
        }
        if (state.CurrentPath is null) elements.Add(PathElement(path, state, PathPaintMode.Stroke, bytes[typesOffset] != PolyDrawTypeMoveTo));
    }

    private static List<(double X, double Y)> ReadEmfPointArray32(byte[] bytes, EmfRecord record, bool shortPoints = false)
    {
        var points = new List<(double X, double Y)>();
        if (record.Size < 28) return points;
        var count = U32(bytes, record.Offset + 24);
        // Validate unsigned counts against this record, not the remaining file.
        var pointSize = shortPoints ? 4 : 8;
        if (count > (record.Size - 28) / pointSize) return points;
        for (var index = 0; index < count; index++)
        {
            var offset = record.Offset + 28 + index * pointSize;
            points.Add(shortPoints ? (I16(bytes, offset), I16(bytes, offset + 2)) : (I32(bytes, offset), I32(bytes, offset + 4)));
        }
        return points;
    }

    private static List<(double X, double Y)> ReadEmfPoints16(byte[] bytes, int offset)
    {
        var count = (int)U32(bytes, offset + 16);
        var pointsOffset = offset + 20;
        var points = new List<(double X, double Y)>();
        for (var index = 0; index < count && pointsOffset + index * 4 + 4 <= bytes.Length; index++)
            points.Add((I16(bytes, pointsOffset + index * 4), I16(bytes, pointsOffset + index * 4 + 2)));
        return points;
    }

    private static List<List<(double X, double Y)>> ReadEmfCompoundPoints(byte[] bytes, EmfRecord record, bool shortPoints)
    {
        var result = new List<List<(double X, double Y)>>();
        if (record.Size < 32) return result;
        var figureCount = U32(bytes, record.Offset + 24);
        var pointCount = U32(bytes, record.Offset + 28);
        if (figureCount > (record.Size - 32) / 4) return result;
        var countsOffset = record.Offset + 32;
        var pointsOffset = countsOffset + (int)figureCount * 4;
        var pointSize = shortPoints ? 4 : 8;
        if (pointCount > (record.Offset + record.Size - pointsOffset) / pointSize) return result;
        uint consumed = 0;
        for (var figure = 0; figure < figureCount; figure++)
        {
            var count = U32(bytes, countsOffset + figure * 4);
            if (count < 2 || count > pointCount - consumed) return result;
            consumed += count;
        }
        var pointIndex = 0;
        for (var figure = 0; figure < figureCount; figure++)
        {
            var count = U32(bytes, countsOffset + figure * 4);
            var points = new List<(double X, double Y)>();
            for (var index = 0; index < count; index++, pointIndex++)
            {
                var offset = pointsOffset + pointIndex * pointSize;
                points.Add(shortPoints ? (I16(bytes, offset), I16(bytes, offset + 2)) : (I32(bytes, offset), I32(bytes, offset + 4)));
            }
            result.Add(points);
        }

        return result;
    }

    private static List<(double X, double Y)> ReadWmfPoints(byte[] bytes, int offset)
    {
        var count = U16(bytes, offset);
        var points = new List<(double X, double Y)>();
        for (var index = 0; index < count && offset + 2 + index * 4 + 4 <= bytes.Length; index++)
            points.Add((I16(bytes, offset + 2 + index * 4), I16(bytes, offset + 2 + index * 4 + 2)));
        return points;
    }

    private static List<List<(double X, double Y)>> ReadWmfPolyPolygon(byte[] bytes, int offset)
    {
        var polygonCount = U16(bytes, offset);
        var countsOffset = offset + 2;
        var pointsOffset = countsOffset + polygonCount * 2;
        var result = new List<List<(double X, double Y)>>();
        for (var polygon = 0; polygon < polygonCount; polygon++)
        {
            var count = U16(bytes, countsOffset + polygon * 2);
            var points = new List<(double X, double Y)>();
            for (var index = 0; index < count; index++)
            {
                points.Add((I16(bytes, pointsOffset), I16(bytes, pointsOffset + 2)));
                pointsOffset += 4;
            }

            result.Add(points);
        }

        return result;
    }

    private static string? EmfTextElement(byte[] bytes, EmfRecord record, DrawState state)
    {
        if (record.Size < 60)
            return null;
        // EmrText starts at byte 36 of EMR_EXTTEXTOUTW, not at the ignored Bounds.
        var x = I32(bytes, record.Offset + 36);
        var y = I32(bytes, record.Offset + 40);
        var chars = U32(bytes, record.Offset + 44);
        var stringOffset = U32(bytes, record.Offset + 48);
        var options = U32(bytes, record.Offset + 52);
        var fixedSize = (options & 0x100) != 0 ? 60u : 76u;
        // Glyph indices are not Unicode. Font-specific glyph playback remains unsupported.
        if ((options & 0x10) != 0 || chars == 0 || stringOffset < fixedSize || stringOffset % 2 != 0 ||
            stringOffset > record.Size || chars > (record.Size - stringOffset) / 2)
            return null;
        var value = Encoding.Unicode.GetString(bytes, record.Offset + (int)stringOffset, (int)chars * 2).TrimEnd('\0');
        if (value.Length == 0)
            return null;
        var point = TransformPoint(state, x, y);
        var weight = state.Font.Weight >= 600 ? " font-weight=\"bold\"" : string.Empty;
        var italic = state.Font.Italic ? " font-style=\"italic\"" : string.Empty;
        return $"<text x=\"{Number(point.X)}\" y=\"{Number(point.Y)}\" fill=\"{state.TextColor}\" font-family=\"{XmlEscape(state.Font.Family)}\" font-size=\"{Number(state.Font.Height)}\"{weight}{italic}{ClipAttr(state)}>{XmlEscape(value)}</text>";
    }

    private static string? EmfStretchDibitsElement(byte[] bytes, int offset, ViewBox viewBox, DrawState state)
    {
        var boundsLeft = I32(bytes, offset);
        var boundsTop = I32(bytes, offset + 4);
        var boundsRight = I32(bytes, offset + 8);
        var boundsBottom = I32(bytes, offset + 12);
        var xDest = I32(bytes, offset + 16);
        var yDest = I32(bytes, offset + 20);
        var offBmiSrc = U32(bytes, offset + 40);
        var cbBmiSrc = U32(bytes, offset + 44);
        var offBitsSrc = U32(bytes, offset + 48);
        var cbBitsSrc = U32(bytes, offset + 52);
        var cxDest = I32(bytes, offset + 64);
        var cyDest = I32(bytes, offset + 68);
        if (cbBmiSrc == 0 || cbBitsSrc == 0)
            return null;
        var bmiStart = offset - 8 + (int)offBmiSrc;
        var bitsStart = offset - 8 + (int)offBitsSrc;
        if (bmiStart + cbBmiSrc > bytes.Length || bitsStart + cbBitsSrc > bytes.Length)
            return null;
        var dib = ConcatBytes(Slice(bytes, bmiStart, (int)cbBmiSrc), Slice(bytes, bitsStart, (int)cbBitsSrc));
        var bmp = DibToBmp(dib);
        var fallback = TransformRect(state, xDest, yDest, xDest + (cxDest == 0 ? (int)viewBox.Width : cxDest), yDest + (cyDest == 0 ? (int)viewBox.Height : cyDest));
        var left = boundsLeft != 0 || boundsRight != 0 ? Math.Min(boundsLeft, boundsRight) : Math.Min(fallback.Left, fallback.Right);
        var top = boundsTop != 0 || boundsBottom != 0 ? Math.Min(boundsTop, boundsBottom) : Math.Min(fallback.Top, fallback.Bottom);
        var width = boundsLeft != 0 || boundsRight != 0 ? Math.Abs(boundsRight - boundsLeft) + 1 : Math.Abs(fallback.Right - fallback.Left);
        var height = boundsTop != 0 || boundsBottom != 0 ? Math.Abs(boundsBottom - boundsTop) + 1 : Math.Abs(fallback.Bottom - fallback.Top);
        return $"<image x=\"{Number(left)}\" y=\"{Number(top)}\" width=\"{Number(width == 0 ? Math.Abs(cxDest == 0 ? viewBox.Width : cxDest) : width)}\" height=\"{Number(height == 0 ? Math.Abs(cyDest == 0 ? viewBox.Height : cyDest) : height)}\" href=\"data:image/bmp;base64,{Convert.ToBase64String(bmp)}\"{ClipAttr(state)} />";
    }

    private static string? WmfStretchDibElement(byte[] bytes, WmfRecord record, DrawState state)
    {
        var p = record.Offset + 6;
        var dibStart = p + 22;
        var recordEnd = record.Offset + record.SizeBytes;
        if (dibStart >= recordEnd || recordEnd > bytes.Length)
            return null;

        var xDest = I16(bytes, p + 20);
        var yDest = I16(bytes, p + 18);
        var width = I16(bytes, p + 16);
        var height = I16(bytes, p + 14);
        var dib = Slice(bytes, dibStart, recordEnd - dibStart);
        var bmp = DibToBmp(dib);
        return $"<image x=\"{xDest}\" y=\"{yDest}\" width=\"{Math.Abs(width) switch { 0 => 1, var w => w }}\" height=\"{Math.Abs(height) switch { 0 => 1, var h => h }}\" href=\"data:image/bmp;base64,{Convert.ToBase64String(bmp)}\"{ClipAttr(state)} />";
    }

    private static byte[] DibToBmp(byte[] dib)
    {
        const int fileHeaderSize = 14;
        var pixelOffset = fileHeaderSize + DibHeaderAndPaletteSize(dib);
        var fileSize = fileHeaderSize + dib.Length;
        var result = new byte[fileSize];
        result[0] = 0x42;
        result[1] = 0x4d;
        SetU32(result, 2, (uint)fileSize);
        SetU32(result, 10, (uint)pixelOffset);
        Buffer.BlockCopy(dib, 0, result, fileHeaderSize, dib.Length);
        return result;
    }

    private static int DibHeaderAndPaletteSize(byte[] dib)
    {
        if (dib.Length < 40)
            return dib.Length;
        var headerSize = U32(dib, 0);
        var bitCount = U16(dib, 14);
        var colorsUsed = U32(dib, 32);
        var paletteEntries = colorsUsed != 0 ? colorsUsed : bitCount <= 8 ? 1u << bitCount : 0;
        return Math.Min(dib.Length, (int)(headerSize + paletteEntries * 4));
    }

    private static string SvgDocument(ViewBox viewBox, List<string> elements, List<string>? defs = null)
    {
        var defsMarkup = defs is { Count: > 0 } ? $"<defs>{string.Join(string.Empty, defs)}</defs>" : string.Empty;
        return $"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"{Number(viewBox.X)} {Number(viewBox.Y)} {Number(viewBox.Width)} {Number(viewBox.Height)}\" width=\"{Number(viewBox.Width)}\" height=\"{Number(viewBox.Height)}\">{defsMarkup}{string.Join(string.Empty, elements)}</svg>";
    }

    private static List<string> MirrorElementsVertically(List<string> elements, ViewBox viewBox)
    {
        return new List<string> { $"<g transform=\"translate(0 {Number(viewBox.Y * 2 + viewBox.Height)}) scale(1 -1)\">{string.Join(string.Empty, elements)}</g>" };
    }

    private static string? ReadEmfClipRegion(byte[] bytes, EmfRecord record, uint regionBytes)
    {
        var rectangles = ReadEmfRegionRectangles(bytes, record, regionBytes, 16);
        return rectangles is null ? null : EmfRegionGeometry(rectangles, null);
    }

    private static List<(int Left, int Top, int Right, int Bottom)>? ReadEmfRegionRectangles(byte[] bytes, EmfRecord record, uint regionBytes, int regionOffset)
    {
        if (regionBytes < 32 || regionBytes > record.Size - regionOffset) return null;
        var at = record.Offset + regionOffset;
        if (U32(bytes, at) != 32 || U32(bytes, at + 4) != 1) return null;
        var count = U32(bytes, at + 8);
        if (count > (regionBytes - 32) / 16) return null;
        var rectangleBytes = count * 16;
        var declaredBytes = U32(bytes, at + 12);
        if (declaredBytes != 0 && declaredBytes != rectangleBytes) return null;
        var rectangles = new List<(int, int, int, int)>();
        for (var index = 0u; index < count; index++)
        {
            var p = at + 32 + (int)index * 16;
            var left = I32(bytes, p); var top = I32(bytes, p + 4);
            var right = I32(bytes, p + 8); var bottom = I32(bytes, p + 12);
            if (left > right || top > bottom) return null;
            if (left == right || top == bottom) continue;
            rectangles.Add((left, top, right, bottom));
        }
        return rectangles;
    }

    private static string? EmfRegionGeometry(List<(int Left, int Top, int Right, int Bottom)> rectangles, DrawState? state)
    {
        var path = new List<string>();
        foreach (var rectangle in rectangles)
        {
            var points = new[] { (X: (double)rectangle.Left, Y: (double)rectangle.Top), (X: (double)rectangle.Right, Y: (double)rectangle.Top), (X: (double)rectangle.Right, Y: (double)rectangle.Bottom), (X: (double)rectangle.Left, Y: (double)rectangle.Bottom) };
            for (var index = 0; index < points.Length; index++)
            {
                if (state is not null) points[index] = TransformPoint(state, points[index].X, points[index].Y);
                if (double.IsNaN(points[index].X) || double.IsInfinity(points[index].X) || double.IsNaN(points[index].Y) || double.IsInfinity(points[index].Y)) return null;
            }
            // Clip records contain device rectangles; FillRgn contains logical rectangles.
            path.Add($"M {Number(points[0].X)} {Number(points[0].Y)} L {Number(points[1].X)} {Number(points[1].Y)} L {Number(points[2].X)} {Number(points[2].Y)} L {Number(points[3].X)} {Number(points[3].Y)} Z");
        }
        return $"d=\"{string.Join(" ", path)}\" fill-rule=\"nonzero\" clip-rule=\"nonzero\"";
    }

    private static void SelectPathClip(DrawState state, uint mode, ViewBox viewBox, List<string> defs, int sequence)
    {
        var geometry = $"d=\"{string.Join(" ", state.SelectedPath!)}\" fill-rule=\"{state.FillRule}\" clip-rule=\"{state.FillRule}\"";
        CombineClipGeometry(state, geometry, mode, viewBox, defs, sequence);
    }

    private static void CombineRectClip(double x1, double y1, double x2, double y2, uint mode, DrawState state, ViewBox? viewBox, List<string> defs, int sequence, bool transformPoints)
    {
        var left = Math.Min(x1, x2); var right = Math.Max(x1, x2);
        var top = Math.Min(y1, y2); var bottom = Math.Max(y1, y2);
        string Point(double x, double y) { var p = transformPoints ? TransformPoint(state, x, y) : (X: x, Y: y); return $"{Number(p.X)} {Number(p.Y)}"; }
        var path = left == right || top == bottom ? string.Empty : $"M {Point(left, top)} L {Point(right, top)} L {Point(right, bottom)} L {Point(left, bottom)} Z";
        CombineClipGeometry(state, $"d=\"{path}\" fill-rule=\"nonzero\" clip-rule=\"nonzero\"", mode, viewBox, defs, sequence);
    }

    private static string ClipViewportAttrs(ViewBox viewBox)
        => $"x=\"{Number(viewBox.X)}\" y=\"{Number(viewBox.Y)}\" width=\"{Number(viewBox.Width)}\" height=\"{Number(viewBox.Height)}\"";

    private static void ResolveClipViewport(List<string> defs, ViewBox viewBox, ClipExpansion expansion)
    {
        // Sum of absolute offsets also covers chains restored through SaveDC,
        // unlike a net displacement or chronological min/max prefix range.
        var domain = new ViewBox { X = viewBox.X - expansion.X, Y = viewBox.Y - expansion.Y, Width = viewBox.Width + 2 * expansion.X, Height = viewBox.Height + 2 * expansion.Y };
        for (var index = 0; index < defs.Count; index++)
            defs[index] = defs[index].Replace(ClipViewportToken, ClipViewportAttrs(domain)).Replace(DefaultClipViewportToken, ClipViewportAttrs(viewBox));
    }

    private static void SetMetaRegion(DrawState state, List<string> defs, ref int sequence)
    {
        // A null selected clip imposes no extra constraint on the metaregion.
        if (state.ActiveClipId is null && state.ActiveMaskId is null) return;
        var id = $"mask{++sequence}";
        var selected = $"<rect {ClipViewportToken} fill=\"#ffffff\"{ClipAttr(state)} />";
        if (state.MetaMaskId is not null) selected = $"<g mask=\"url(#{state.MetaMaskId})\">{selected}</g>";
        defs.Add($"<mask id=\"{id}\" maskUnits=\"userSpaceOnUse\" maskContentUnits=\"userSpaceOnUse\" {ClipViewportToken}>{selected}</mask>");
        state.MetaMaskId = id;
        state.ActiveClipId = null;
        state.ActiveMaskId = null;
    }

    private static void OffsetSelectedClip(double dx, double dy, DrawState state, List<string> defs, ref int sequence, ClipExpansion expansion)
    {
        if ((state.ActiveClipId is null && state.ActiveMaskId is null) || (dx == 0 && dy == 0) || double.IsNaN(dx) || double.IsInfinity(dx) || double.IsNaN(dy) || double.IsInfinity(dy)) return;
        expansion.X += Math.Abs(dx); expansion.Y += Math.Abs(dy);
        var id = $"mask{++sequence}";
        defs.Add($"<mask id=\"{id}\" maskUnits=\"userSpaceOnUse\" maskContentUnits=\"userSpaceOnUse\" {ClipViewportToken}><g transform=\"translate({Number(dx)} {Number(dy)})\"><rect {ClipViewportToken} fill=\"#ffffff\"{ClipAttr(state)} /></g></mask>");
        state.ActiveClipId = null; state.ActiveMaskId = id;
    }

    private static void CombineClipGeometry(DrawState state, string geometry, uint mode, ViewBox? viewBox, List<string> defs, int sequence)
    {
        if (mode == 5 || (mode == 1 && state.ActiveClipId is null && state.ActiveMaskId is null))
        {
            var id = $"clip{sequence}";
            defs.Add($"<clipPath id=\"{id}\"><path {geometry} /></clipPath>");
            state.ActiveClipId = id;
            state.ActiveMaskId = null;
            return;
        }
        // Boolean regions use luminance masks: white includes, black excludes.
        // Resource bounds expand for later offsets, without expanding a captured
        // default clipping region itself.
        var old = ClipAttr(state);
        var rect = ClipViewportToken;
        var previous = $"<rect {(old.Length == 0 ? DefaultClipViewportToken : rect)} fill=\"#ffffff\"{old} />";
        var include = $"<path {geometry} fill=\"#ffffff\" />";
        var exclude = $"<path {geometry} fill=\"#000000\" />";
        var content = mode switch
        {
            1 => $"<g{old}>{include}</g>",
            2 => previous + include,
            3 => previous + include + $"<path {geometry} fill=\"#000000\"{old} />",
            _ => previous + exclude,
        };
        var maskId = $"mask{sequence}";
        defs.Add($"<mask id=\"{maskId}\" maskUnits=\"userSpaceOnUse\" maskContentUnits=\"userSpaceOnUse\" {rect}>{content}</mask>");
        state.ActiveClipId = null;
        state.ActiveMaskId = maskId;
    }

    private static string LineElement(double x1, double y1, double x2, double y2, DrawState state,bool fixedCurrent=false)
    {
        if(UsesNativeCosmeticDashes(state))
        {
            if(state.AdvancedCoordinates||fixedCurrent)
            {
                // ArcTo retains a fixed current point even without an explicit
                // world-transform record. New compatible-mode LineTo endpoints
                // still use their normal integer-device quantization.
                var path=new MetafilePath();AppendNativePoint(path,"M",(x1,y1),state,fixedCurrent);AppendNativePoint(path,"L",(x2,y2),state);
                if(TryCosmeticPixelPath(path,state,PathPaintMode.Stroke,true,out var pixels))return pixels;
            }
            else if(TryCosmeticPixelLine(x1,y1,x2,y2,state,out var pixels))return pixels;
        }
        if (!state.Pen.None && !ReferenceEquals(state.StyledPen, state.Pen)) { state.StyledPen = state.Pen; state.CosmeticPhase = 0; }
        // GDI cosmetic patterns count major-axis device pixels, not Euclidean
        // SVG path length. This also retains the pattern for 45-degree lines.
        var major = Math.Max(Math.Abs(x2 - x1), Math.Abs(y2 - y1));
        var pathLength = UsesNativeCosmeticDashes(state) && major > 0 ? $" pathLength=\"{Number(major)}\"" : string.Empty;
        return $"<line x1=\"{Number(x1)}\" y1=\"{Number(y1)}\" x2=\"{Number(x2)}\" y2=\"{Number(y2)}\"{pathLength} {StrokeAttrs(state)} fill=\"none\"{ClipAttr(state)} />";
    }

    private static bool TryCosmeticPixelLine(double x1, double y1, double x2, double y2, DrawState state, out string element)
    {
        element = string.Empty;
        if (new[] { x1, y1, x2, y2 }.Any(value => double.IsNaN(value) || double.IsInfinity(value))) return false;
        var x = Math.Floor(x1 + .5); var y = Math.Floor(y1 + .5);
        var endX = Math.Floor(x2 + .5); var endY = Math.Floor(y2 + .5);
        var dx = Math.Abs(endX - x); var dy = Math.Abs(endY - y);
        // Keep hostile coordinates from allocating an unbounded pixel path.
        // Longer lines retain the bounded SVG outline approximation below.
        var count = Math.Max(dx, dy);
        if (count > 262144) return false;
        var foreground = new StringBuilder(); var background = new StringBuilder();
        if (!ReferenceEquals(state.StyledPen, state.Pen)) { state.StyledPen = state.Pen; state.CosmeticPhase = 0; }
        var cycle = (long)state.Pen.DashArray!.Sum() * (state.Pen.DashArray.Length % 2 == 0 ? 1 : 2);
        var phase = state.CosmeticPhase % cycle;
        var dash = 0; var ink = true;
        while (phase >= state.Pen.DashArray[dash]) { phase -= (long)state.Pen.DashArray[dash]; dash = (dash + 1) % state.Pen.DashArray.Length; ink = !ink; }
        var remaining = state.Pen.DashArray[dash] - phase;
        var error = dx - dy; var sx = x < endX ? 1 : -1; var sy = y < endY ? 1 : -1;
        for (var step = 0; step < count; step++)
        {
            if (ink || state.Pen.OpaqueDashGaps && state.BackgroundMode == 2)
                (ink ? foreground : background).Append($"M {Number(x)} {Number(y)}h1v1h-1Z ");
            if (--remaining == 0) { dash = (dash + 1) % state.Pen.DashArray.Length; remaining = state.Pen.DashArray[dash]; ink = !ink; }
            var twice = error * 2;
            // Native half-way ties favor the upper/left device pixel even
            // when the line is traversed in the reverse direction.
            if (twice > -dy || twice == -dy && sx < 0) { error -= dy; x += sx; }
            if (twice < dx || twice == dx && sy < 0) { error += dx; y += sy; }
        }
        string Paint(StringBuilder path, string color) => path.Length == 0 ? string.Empty : $"<path d=\"{path.ToString().TrimEnd()}\" stroke=\"none\" fill=\"{color}\"{ClipAttr(state)} />";
        element = $"<g>{Paint(background, state.BackgroundColor)}{Paint(foreground, state.Pen.Color)}</g>";
        state.CosmeticPhase = (state.CosmeticPhase + (long)count) % cycle;
        return true;
    }

    // Arc records can leave a native FIX current point even in GM_COMPATIBLE.
    // Preserve that start without changing how new integer logical endpoints map.
    private static bool HasFractionalCurrentPoint(DrawState state)
        =>state.LogicalCurrentX!=Math.Truncate(state.LogicalCurrentX)||state.LogicalCurrentY!=Math.Truncate(state.LogicalCurrentY);

    private static void AppendNativePoint(MetafilePath path,string command,(double X,double Y) point,DrawState state,bool forceFixed=false)
    {
        path.NativePoints[path.Count]=NativeDevicePoint(point,state,forceFixed);
        path.Add($"{command} {Number(point.X)} {Number(point.Y)}");
    }

    private static (double X,double Y) NativeDevicePoint((double X,double Y) point,DrawState state,bool forceFixed=false)
    {
        var t=state.WorldTransform;
        if(state.AdvancedCoordinates||forceFixed)
        {
            // GDI quantizes the linear component and device translation separately.
            // Keep this metadata independent of SVG's three-decimal formatting.
            double Fixed(double value)=>Math.Round(value*16,MidpointRounding.AwayFromZero)/16;
            var ox=state.ViewportOrgX+(t.Dx-state.WindowOrgX)*state.ViewportExtX/(state.WindowExtX==0?1:state.WindowExtX);
            var oy=state.ViewportOrgY+(t.Dy-state.WindowOrgY)*state.ViewportExtY/(state.WindowExtY==0?1:state.WindowExtY);
            return (Fixed(point.X-ox)+Fixed(ox),Fixed(point.Y-oy)+Fixed(oy));
        }
        return (Math.Floor(point.X+.5),Math.Floor(point.Y+.5));
    }

    private static void AppendNativeCubic(MetafilePath path,(double X,double Y) a,(double X,double Y) b,(double X,double Y) c,DrawState state)
    {
        var na=NativeDevicePoint(a,state);var nb=NativeDevicePoint(b,state);var nc=NativeDevicePoint(c,state);
        path.NativeCubics[path.Count]=new[]{na.X,na.Y,nb.X,nb.Y,nc.X,nc.Y};
        path.Add($"C {Number(a.X)} {Number(a.Y)} {Number(b.X)} {Number(b.Y)} {Number(c.X)} {Number(c.Y)}");
    }

    private static void AppendCosmeticGiqSegment((double X,double Y) start,(double X,double Y) end,DrawState state,StringBuilder foreground,StringBuilder background)
    {
        // A native cosmetic segment lights a pixel only when it exits that
        // pixel's half-pixel diamond. Endpoint inclusion is slope-dependent:
        // bottom corners always belong, right corners except at slope +1,
        // and the lower parallel edge belongs at slopes +1/-1. Testing exits
        // also handles sub-pixel segments and joins without phantom style steps.
        var dx=end.X-start.X;var dy=end.Y-start.Y;
        if(dx==0&&dy==0)return;
        var horizontal=Math.Abs(dx)>=Math.Abs(dy);
        var a=horizontal?start.X:start.Y;var b=horizontal?end.X:end.Y;
        var sign=b>a?1:-1;
        var first=sign>0?Math.Floor(a)-1:Math.Ceiling(a)+1;
        var stop=sign>0?Math.Ceiling(b)+1:Math.Floor(b)-1;
        bool Exits(double x,double y)
        {
            // All endpoints are 27.4 FIX and each segment is bounded by the
            // 262144-step path budget. Relative products fit Int64 exactly.
            // Computing a boundary point with floating-point interpolation can
            // put an exact diamond edge just outside and drop a style step.
            var sx=(long)((start.X-x)*16);var sy=(long)((start.Y-y)*16);
            var fx=(long)(dx*16);var fy=(long)(dy*16);
            long en=0,ed=1,ex=1,xd=1;var haveExit=false;
            bool Clip(long origin,long delta)
            {
                if(delta==0)return Math.Abs(origin)<=8;
                var n1=-8-origin;var n2=8-origin;
                if(delta<0){delta=-delta;var old=n1;n1=-n2;n2=-old;}
                if(n1*ed>en*delta){en=n1;ed=delta;}
                if(!haveExit||n2*xd<ex*delta){ex=n2;xd=delta;haveExit=true;}
                return en*xd<=ex*ed;
            }
            var u=sx+sy;var v=sx-sy;var du=fx+fy;var dv=fx-fy;
            if(!Clip(u,du)||!Clip(v,dv)||ex<0||ex>xd||en>ed)return false;
            // The two lower parallel edges belong; the two upper ones do not.
            if(du==0&&u==-8||dv==0&&v==8)return false;
            bool InsideAt(long n,long d)
            {
                var px=sx*d+fx*n;var py=sy*d+fy*n;var edge=8*d;
                var distance=Math.Abs(px)+Math.Abs(py);
                if(distance!=edge)return distance<edge;
                if(py==edge)return true;
                if(px==edge)return fy!=fx;
                if(px==-edge)return fy==fx;
                return py>0&&(px<0?fy==fx:fy==-fx);
            }
            if(en*xd==ex*ed&&!InsideAt(ex,xd))return false;
            return ex!=xd||!InsideAt(1,1);
        }
        var cycle=(long)state.Pen.DashArray!.Sum()*(state.Pen.DashArray.Length%2==0?1:2);
        var phase=state.CosmeticPhase%cycle;var dash=0;var ink=true;
        while(phase>=state.Pen.DashArray[dash]){phase-=(long)state.Pen.DashArray[dash];dash=(dash+1)%state.Pen.DashArray.Length;ink=!ink;}
        var remaining=state.Pen.DashArray[dash]-phase;
        for(var major=first;sign>0?major<=stop:major>=stop;major+=sign)
        {
            var minor=horizontal?start.Y+(major-start.X)*dy/dx:start.X+(major-start.Y)*dx/dy;
            var nearest=Math.Ceiling(minor-.5);
            for(var offset=-1;offset<=1;offset++)
            {
                var x=horizontal?major:nearest+offset;var y=horizontal?nearest+offset:major;
                if(!Exits(x,y))continue;
                if(ink||state.Pen.OpaqueDashGaps&&state.BackgroundMode==2)(ink?foreground:background).Append($"M {Number(x)} {Number(y)}h1v1h-1Z ");
                if(--remaining==0){dash=(dash+1)%state.Pen.DashArray.Length;remaining=state.Pen.DashArray[dash];ink=!ink;}
                state.CosmeticPhase=(state.CosmeticPhase+1)%cycle;
            }
        }
    }
    private static bool TryFlattenStoredPath(MetafilePath source,out MetafilePath flattened,Dictionary<int,(double X,double Y)>? tangents=null)
    {
        var candidate=new MetafilePath{NativePolygonFill=source.NativePolygonFill};flattened=candidate;double x=0,y=0,startX=0,startY=0;
        bool Add(char kind,double px,double py)
        {
            if(candidate.Count>=65536||double.IsNaN(px)||double.IsInfinity(px)||double.IsNaN(py)||double.IsInfinity(py))return false;
            candidate.NativePoints[candidate.Count]=(px,py);
            candidate.Add($"{kind} {px.ToString("0.####",CultureInfo.InvariantCulture)} {py.ToString("0.####",CultureInfo.InvariantCulture)}");return true;
        }
        for(var index=0;index<source.Count;index++)
        {
            var values=source[index].Split(new[]{' '},StringSplitOptions.RemoveEmptyEntries);
            if(values.Length==0)return false;
            if(values.Length==1&&values[0]=="Z"){if(candidate.Count>=65536)return false;candidate.Add("Z");x=startX;y=startY;continue;}
            if(values[0]=="C")
            {
                if(!source.NativeCubics.TryGetValue(index,out var cubic)||cubic.Length%6!=0)return false;
                for(var at=0;at<cubic.Length;at+=6)
                {
                    if(!NativeBezierFlattener.TryFlatten(new[]{(x,y),(cubic[at],cubic[at+1]),(cubic[at+2],cubic[at+3]),(cubic[at+4],cubic[at+5])},out var points))return false;
                    var first=candidate.Count-1;
                    foreach(var point in points.Skip(1))if(!Add('L',point.X,point.Y))return false;
                    if(tangents is not null&&candidate.Count>first+2)
                    {
                        // WidenPath uses the original endpoint tangents for the
                        // first/last flattened edges. Explicit FlattenPath does
                        // not retain them and therefore can widen differently.
                        var controls=new[]{(X:x,Y:y),(X:cubic[at],Y:cubic[at+1]),(X:cubic[at+2],Y:cubic[at+3]),(X:cubic[at+4],Y:cubic[at+5])};
                        // A coincident control uses the flattened chord; GDI
                        // does not search farther controls for a fallback ray.
                        var start=controls[1];var end=controls[2];
                        if(start!=controls[0])tangents[first]=(start.X-x,start.Y-y);
                        if(end!=controls[3])tangents[candidate.Count-2]=(controls[3].X-end.X,controls[3].Y-end.Y);
                    }
                    x=cubic[at+4];y=cubic[at+5];
                }
                continue;
            }
            if(values.Length!=3||values[0] is not ("M" or "L")||!double.TryParse(values[1],NumberStyles.Float,CultureInfo.InvariantCulture,out var px)||!double.TryParse(values[2],NumberStyles.Float,CultureInfo.InvariantCulture,out var py))return false;
            if(source.NativePoints.TryGetValue(index,out var native)){px=native.X;py=native.Y;}
            if(!Add(values[0][0],px,py))return false;x=px;y=py;
            if(values[0]=="M"){startX=x;startY=y;}
        }
        return true;
    }

    private static bool TryCosmeticPixelPath(MetafilePath path, DrawState state, PathPaintMode mode, bool continueStyle, out string element)
    {
        element = string.Empty;
        var commands = new List<(char Type, double X, double Y)>();
        double x = 0, y = 0, startX = 0, startY = 0, budget = 0;
        bool AddBudget(double nextX,double nextY)
        {
            if(commands.Count>0){var last=commands[commands.Count-1];budget+=Math.Max(Math.Abs(nextX-last.X),Math.Abs(nextY-last.Y))+2;}
            return budget<=262144;
        }
        for (var commandIndex=0; commandIndex<path.Count; commandIndex++)
        {
            var command=path[commandIndex];
            var values = command.Split(new[] { ' ' }, StringSplitOptions.RemoveEmptyEntries);
            if (values[0]=="C")
            {
                if (!path.NativeCubics.TryGetValue(commandIndex,out var cubic)) return false;
                if(cubic.Length%6!=0)return false;
                for(var at=0;at<cubic.Length;at+=6)
                {
                    (double X,double Y) P(int offset)=>(cubic[at+offset],cubic[at+offset+1]);
                    if (!NativeBezierFlattener.TryFlatten(new[]{(x,y),P(0),P(2),P(4)},out var points)) return false;
                    foreach(var point in points.Skip(1)){if(!AddBudget(point.X,point.Y))return false;commands.Add(('F',point.X,point.Y));}
                    // Keep the stored basis even if native flattening ends short.
                    x=cubic[at+4];y=cubic[at+5];
                }
                continue;
            }
            if (values.Length == 1 && values[0] == "Z") { if(!AddBudget(startX,startY))return false;commands.Add(('Z', startX, startY));x=startX; y=startY; continue; }
            if (values.Length != 3 || values[0] is not ("M" or "L") ||
                !double.TryParse(values[1], NumberStyles.Float, CultureInfo.InvariantCulture, out var px) ||
                !double.TryParse(values[2], NumberStyles.Float, CultureInfo.InvariantCulture, out var py) ||
                double.IsNaN(px) || double.IsInfinity(px) || double.IsNaN(py) || double.IsInfinity(py)) return false;
            if(path.NativePoints.TryGetValue(commandIndex,out var nativePoint)){px=nativePoint.X;py=nativePoint.Y;}
            else {px = Math.Floor(px + .5); py = Math.Floor(py + .5);}
            if(double.IsNaN(px)||double.IsInfinity(px)||double.IsNaN(py)||double.IsInfinity(py))return false;
            if (values[0] == "M") { startX=px; startY=py; } else if(!AddBudget(px,py))return false;
            commands.Add((values[0][0],px,py)); x=px; y=py;
        }
        if (budget > 262144 || commands.Count == 0 || commands[0].Type != 'M') return false;
        var working = CloneState(state);
        // One native stroke paints every opaque gap before foreground ink;
        // separate LineTo records still paint in their original call order.
        var foreground = new StringBuilder(); var background = new StringBuilder(); var firstMove = true;
        if (!ReferenceEquals(working.StyledPen,working.Pen)) { working.StyledPen=working.Pen;working.CosmeticPhase=0; }
        for(var index=0;index<commands.Count;index++)
        {
            var command=commands[index];
            if (command.Type == 'M') { if (!firstMove || !continueStyle) working.CosmeticPhase=0; firstMove=false; }
            else AppendCosmeticGiqSegment((x,y),(command.X,command.Y),working,foreground,background);
            x=command.X; y=command.Y;
        }
        state.CosmeticPhase=working.CosmeticPhase; state.StyledPen=working.StyledPen;
        var fill = mode == PathPaintMode.Stroke ? string.Empty : $"<path d=\"{string.Join(" ",path)}\" stroke=\"none\" {FillAttrs(state)} {FillRuleAttr(state)}{ClipAttr(state)} />";
        string Paint(StringBuilder pixels,string color)=>pixels.Length==0?string.Empty:$"<path d=\"{pixels.ToString().TrimEnd()}\" stroke=\"none\" fill=\"{color}\"{ClipAttr(state)} />";
        element=$"<g>{fill}{Paint(background,state.BackgroundColor)}{Paint(foreground,state.Pen.Color)}</g>";
        return true;
    }

    private static string RectElement(double left, double top, double right, double bottom, DrawState state)
    {
        return $"<rect x=\"{Number(Math.Min(left, right))}\" y=\"{Number(Math.Min(top, bottom))}\" width=\"{Number(Math.Abs(right - left))}\" height=\"{Number(Math.Abs(bottom - top))}\" {PaintAttrs(state)}{ClipAttr(state)} />";
    }

    private static string EllipseElement(double left, double top, double right, double bottom, DrawState state)
    {
        var width = Math.Abs(right - left);
        var height = Math.Abs(bottom - top);
        return $"<ellipse cx=\"{Number(Math.Min(left, right) + width / 2)}\" cy=\"{Number(Math.Min(top, bottom) + height / 2)}\" rx=\"{Number(width / 2)}\" ry=\"{Number(height / 2)}\" {PaintAttrs(state)}{ClipAttr(state)} />";
    }

    private static string PolyElement(List<(double X, double Y)> points, bool closed, DrawState state)
    {
        if (points.Count == 0)
            return string.Empty;
        if (UsesNativeCosmeticDashes(state))
        {
            var path = new MetafilePath();AppendNativePoint(path,"M",points[0],state);
            foreach(var point in points.Skip(1))AppendNativePoint(path,"L",point,state);if (closed) path.Add("Z");
            if (TryCosmeticPixelPath(path,state,closed?PathPaintMode.Paint:PathPaintMode.Stroke,false,out var pixels)) return pixels;
        }
        var tag = closed ? "polygon" : "polyline";
        var fill = closed ? $"{FillAttrs(state)} {FillRuleAttr(state)}" : "fill=\"none\"";
        return $"<{tag} points=\"{string.Join(" ", points.ConvertAll(point => $"{Number(point.X)},{Number(point.Y)}"))}\" {StrokeAttrs(state)} {fill}{ClipAttr(state)} />";
    }

    private static string StoredPathElement(MetafilePath path,DrawState state,PathPaintMode mode)
    {
        // A standalone stroke updates style position but does not initialize
        // the ambient LineTo pen. Preserve that lazy pen-selection state.
        var styled=state.StyledPen;
        try{return PathElement(path,state,mode);}
        finally{state.StyledPen=styled;}
    }

    private static bool TryWidenStoredLine(MetafilePath path,DrawState state,out MetafilePath outline)
    {
        outline=new MetafilePath();
        Dictionary<int,(double X,double Y)>? tangents=null;
        if(path.Any(command=>command.StartsWith("C ",StringComparison.Ordinal)))
        {
            tangents=new Dictionary<int,(double X,double Y)>();
            if(state.Pen.LineCap!="round"||state.Pen.LineJoin!="round"||!TryFlattenStoredPath(path,out var flattened,tangents))return false;
            path=flattened;
        }
        var closed=path.Count>0&&path[path.Count-1]=="Z";var count=path.Count-(closed?1:0);
        if(state.Pen.None||state.Pen.GeometricWidth is not {} width||state.Pen.LineCap is not ("butt" or "square" or "round")||state.Pen.DashArray is not null||count<2||!path[0].StartsWith("M ",StringComparison.Ordinal)||Enumerable.Range(1,count-1).Any(i=>!path[i].StartsWith("L ",StringComparison.Ordinal))||Enumerable.Range(0,count).Any(i=>!path.NativePoints.ContainsKey(i)))return false;
        var origin=TransformPoint(state,0,0);var x=TransformPoint(state,1,0);var y=TransformPoint(state,0,1);
        if(x.X-origin.X!=1||x.Y-origin.Y!=0||y.X-origin.X!=0||y.Y-origin.Y!=1)return false;
        (double X,double Y)[][] figures;
        if(!closed&&count==2)
        {
            if(!NativeFlatPenBuilder.TryBuild(path.NativePoints[0],path.NativePoints[1],width,out var points,state.Pen.LineCap=="square",state.Pen.LineCap=="round",state.Pen.LineJoin=="round"))return false;
            figures=new[]{points};
        }
        else if(state.Pen.LineCap!="round"||state.Pen.LineJoin!="round"||!NativeFlatPenBuilder.TryBuildRoundFigures(Enumerable.Range(0,count).Select(i=>path.NativePoints[i]).ToArray(),width,closed,out figures,tangents))return false;
        foreach(var figure in figures)
        {
            for(var i=0;i<figure.Length;i++)
            {
                var point=figure[i];outline.NativePoints[outline.Count]=point;
                outline.Add($"{(i==0?'M':'L')} {point.X.ToString("0.####",CultureInfo.InvariantCulture)} {point.Y.ToString("0.####",CultureInfo.InvariantCulture)}");
            }
            outline.Add("Z");
        }
        outline.NativePolygonFill=true;return true;
    }

    private static bool TryNativeContours(MetafilePath path,out (double X,double Y)[][] contours)
    {
        contours=Array.Empty<(double X,double Y)[]>();var result=new List<(double X,double Y)[]>();List<(double X,double Y)>? current=null;
        for(var i=0;i<path.Count;i++)
        {
            var command=path[i];
            if(command=="Z")
            {
                if(current is null||current.Count==0)return false;result.Add(current.ToArray());current=null;
            }
            else
            {
                if(command.StartsWith("M ",StringComparison.Ordinal)){if(current is not null)return false;current=new List<(double X,double Y)>();}
                else if(!command.StartsWith("L ",StringComparison.Ordinal))return false;
                if(current is null||!path.NativePoints.TryGetValue(i,out var point))return false;current.Add(point);
            }
        }
        if(current is not null||result.Count==0)return false;contours=result.ToArray();return true;
    }

    private static string PathElement(MetafilePath path, DrawState state, PathPaintMode mode, bool continueCosmeticStyle = false)
    {
        if(mode==PathPaintMode.Fill&&path.NativePolygonFill&&state.Brush.Hatch is null&&TryNativeContours(path,out var contours)&&NativeQuadRasterizer.TryFillContours(contours,out var fillPixels,state.FillRule=="nonzero"))
            return state.Brush.None||fillPixels.Length==0?string.Empty:$"<path d=\"{fillPixels}\" stroke=\"none\" fill=\"{state.Brush.Color}\"{ClipAttr(state)} />";
        if (mode != PathPaintMode.Fill && UsesNativeCosmeticDashes(state) && TryCosmeticPixelPath(path,state,mode,continueCosmeticStyle,out var pixels)) return pixels;
        if (mode != PathPaintMode.Fill && !state.Pen.None && !ReferenceEquals(state.StyledPen,state.Pen)) { state.StyledPen=state.Pen; state.CosmeticPhase=0; }
        var stroke = mode == PathPaintMode.Fill ? "stroke=\"none\"" : StrokeAttrs(state);
        var fill = mode == PathPaintMode.Stroke ? "fill=\"none\"" : FillAttrs(state);
        var fillRule = mode == PathPaintMode.Stroke ? string.Empty : $" {FillRuleAttr(state)}";
        return $"<path d=\"{string.Join(" ", path)}\" {stroke} {fill}{fillRule}{ClipAttr(state)} />";
    }

    private static string PaintAttrs(DrawState state)
    {
        return $"{StrokeAttrs(state)} {FillAttrs(state)}";
    }

    private static double StrokeDeviceWidth(DrawState state)
    {
        if(state.Pen.LogicalWidth is not {} logical)return state.Pen.Width;
        if(logical==0)return 1;
        var t=state.WorldTransform;var sx=state.ViewportExtX/(state.WindowExtX==0?1:state.WindowExtX);var sy=state.ViewportExtY/(state.WindowExtY==0?1:state.WindowExtY);
        var x=Math.Sqrt(t.M11*t.M11*sx*sx+t.M12*t.M12*sy*sy);var y=Math.Sqrt(t.M21*t.M21*sx*sx+t.M22*t.M22*sy*sy);
        return Math.Max(1,Math.Round(logical*Math.Max(x,y),MidpointRounding.AwayFromZero));
    }
    private static bool UsesNativeCosmeticDashes(DrawState state)=>state.Pen.CosmeticDashes&&StrokeDeviceWidth(state)<=1;

    private static string StrokeAttrs(DrawState state)
    {
        if (state.Pen.None) return "stroke=\"none\"";
        var width=StrokeDeviceWidth(state);var attributes = $"stroke=\"{state.Pen.Color}\" stroke-width=\"{Number(width)}\"";
        // A zero-width GDI pen stays one device pixel wide at any drawing scale.
        if (state.Pen.LogicalWidth == 0) attributes += " vector-effect=\"non-scaling-stroke\"";
        var cap=state.Pen.LineCap??(state.Pen.LogicalWidth is not null&&width>1?"round":null);
        var join=state.Pen.LineJoin??(state.Pen.LogicalWidth is not null&&width>1?"round":null);
        if (cap is not null) attributes += $" stroke-linecap=\"{cap}\"";
        if (join is not null) attributes += $" stroke-linejoin=\"{join}\"";
        if (state.Pen.LineJoin == "miter") attributes += $" stroke-miterlimit=\"{Number(state.MiterLimit)}\"";
        if ((state.Pen.LogicalWidth is null||width<=1)&&state.Pen.DashArray is { Length: > 0 } dashes) attributes += $" stroke-dasharray=\"{string.Join(" ", dashes.Select(Number))}\"";
        if (UsesNativeCosmeticDashes(state)) attributes += " shape-rendering=\"crispEdges\"";
        return attributes;
    }

    private static string FillAttrs(DrawState state)
    {
        return state.Brush.None ? "fill=\"none\"" : $"fill=\"{state.ResolvedBrushFill ?? state.Brush.Color}\"";
    }

    private static bool UsesEmfBrush(uint type) => type is EMR.Rectangle or EMR.Ellipse or EMR.RoundRect
        or EMR.Chord or EMR.Pie or EMR.Polygon or EMR.Polygon16 or EMR.PolyPolygon or EMR.PolyPolygon16
        or EMR.FillPath or EMR.StrokeAndFillPath;

    private static string ResolveBrushFill(BrushObject brush, DrawState state, List<string> defs, Dictionary<string, string> patterns)
    {
        if (brush.None) return "none";
        if (brush.Hatch is not { } hatch) return brush.Color;
        // GDI's six standard hatches are 8x8 device-pixel masks. Geometry is
        // already mapped to device space; neither mapping nor world transforms
        // should scale or rotate the tile. Preserve the native pixel phase.
        var x = (state.BrushOrgX % 8 + 8) % 8; var y = (state.BrushOrgY % 8 + 8) % 8;
        var background = state.BackgroundMode == 2 ? state.BackgroundColor : "transparent";
        var key = $"{hatch}:{brush.Color}:{background}:{x}:{y}";
        if (!patterns.TryGetValue(key, out var id))
        {
            id = $"hatch{patterns.Count + 1}";
            var pixels = new StringBuilder();
            for (var row = 0; row < 8; row++)
                for (var column = 0; column < 8; column++)
                {
                    var painted = hatch switch { 0 => row == 3, 1 => column == 4, 2 => row == column, 3 => row + column == 7, 4 => row == 3 || column == 4, _ => row == column || row + column == 7 };
                    if (painted) pixels.Append($"M {column} {row}h1v1h-1Z ");
                }
            var backdrop = state.BackgroundMode == 2 ? $"<rect width=\"8\" height=\"8\" fill=\"{state.BackgroundColor}\" />" : string.Empty;
            defs.Add($"<pattern id=\"{id}\" patternUnits=\"userSpaceOnUse\" x=\"{x}\" y=\"{y}\" width=\"8\" height=\"8\">{backdrop}<path d=\"{pixels.ToString().TrimEnd()}\" fill=\"{brush.Color}\" /></pattern>");
            patterns.Add(key, id);
        }
        return $"url(#{id})";
    }

    private static string FillRuleAttr(DrawState state)
    {
        return $"fill-rule=\"{state.FillRule}\"";
    }

    private static string PolyFillRule(uint mode)
    {
        return mode == 2 ? "nonzero" : "evenodd";
    }

    private static string ClipAttr(DrawState state)
    {
        return (state.ActiveClipId is null ? string.Empty : $" clip-path=\"url(#{state.ActiveClipId})\"")
            + (state.ActiveMaskId is null ? string.Empty : $" mask=\"url(#{state.ActiveMaskId})\"");
    }

    private static string ColorRef(byte[] bytes, int offset)
    {
        return $"#{Hex(Get(bytes, offset))}{Hex(Get(bytes, offset + 1))}{Hex(Get(bytes, offset + 2))}";
    }

    private static string Hex(byte value)
    {
        return value.ToString("x2", CultureInfo.InvariantCulture);
    }

    private static byte[] ConcatBytes(params byte[][] chunks)
    {
        var result = new byte[0];
        var total = 0;
        foreach (var chunk in chunks)
            total += chunk.Length;
        result = new byte[total];
        var offset = 0;
        foreach (var chunk in chunks)
        {
            Buffer.BlockCopy(chunk, 0, result, offset, chunk.Length);
            offset += chunk.Length;
        }

        return result;
    }

    private static ushort U16(byte[] bytes, int offset)
    {
        return (ushort)(Get(bytes, offset) | (Get(bytes, offset + 1) << 8));
    }

    private static short I16(byte[] bytes, int offset)
    {
        return unchecked((short)U16(bytes, offset));
    }

    private static uint U32(byte[] bytes, int offset)
    {
        return (uint)(Get(bytes, offset) | (Get(bytes, offset + 1) << 8) | (Get(bytes, offset + 2) << 16) | (Get(bytes, offset + 3) << 24));
    }

    private static int I32(byte[] bytes, int offset)
    {
        return unchecked((int)U32(bytes, offset));
    }

    private static float F32(byte[] bytes, int offset)
    {
        return BitConverter.ToSingle(bytes, offset);
    }

    private static void SetU32(byte[] bytes, int offset, uint value)
    {
        bytes[offset] = (byte)(value & 0xff);
        bytes[offset + 1] = (byte)((value >> 8) & 0xff);
        bytes[offset + 2] = (byte)((value >> 16) & 0xff);
        bytes[offset + 3] = (byte)((value >> 24) & 0xff);
    }

    private static string Ascii4(byte[] bytes, int offset)
    {
        return new string(new[] { (char)Get(bytes, offset), (char)Get(bytes, offset + 1), (char)Get(bytes, offset + 2), (char)Get(bytes, offset + 3) });
    }

    private static string XmlEscape(string value)
    {
        var safe = new StringBuilder(value.Length);
        for (var at = 0; at < value.Length; at++)
        {
            var c = value[at];
            if (char.IsHighSurrogate(c) && at + 1 < value.Length && char.IsLowSurrogate(value[at + 1]))
            { safe.Append(c).Append(value[++at]); continue; }
            safe.Append(c is '\t' or '\r' or '\n' || c >= ' ' && c <= '\uD7FF' || c >= '\uE000' && c <= '\uFFFD' ? c : '\uFFFD');
        }
        return safe.ToString()
            .Replace("&", "&amp;")
            .Replace("<", "&lt;")
            .Replace(">", "&gt;")
            .Replace("\"", "&quot;");
    }

    private static byte[] Slice(byte[] bytes, int offset, int count)
    {
        var result = new byte[count];
        Buffer.BlockCopy(bytes, offset, result, 0, count);
        return result;
    }

    private static byte Get(byte[] bytes, int offset)
    {
        return offset >= 0 && offset < bytes.Length ? bytes[offset] : (byte)0;
    }

    private static string Number(double value)
    {
        return value.ToString("0.###", CultureInfo.InvariantCulture);
    }

    private const byte PolyDrawTypeMoveTo = 0x06;
    private const byte PolyDrawTypeLineTo = 0x02;
    private const byte PolyDrawTypeBezierTo = 0x04;
    private const byte PolyDrawTypeCloseFigure = 0x01;
}

internal abstract class MetafileObject
{
}

internal sealed class PenObject : MetafileObject
{
    public double? GeometricWidth { get; set; }
    public double? LogicalWidth { get; set; }
    public bool CosmeticDashes { get; set; }
    public bool OpaqueDashGaps { get; set; }
    public double[]? DashArray { get; set; }
    public string? LineCap { get; set; }

    public string? LineJoin { get; set; }

    public string Color { get; set; } = "#000000";

    public double Width { get; set; } = 1;

    public bool None { get; set; }
}

internal sealed class BrushObject : MetafileObject
{
    public int? Hatch { get; set; }
    public string Color { get; set; } = "#ffffff";

    public bool None { get; set; }
}

internal sealed class FontObject : MetafileObject
{
    public string Family { get; set; } = "Arial";

    public double Height { get; set; } = 12;

    public int Weight { get; set; } = 400;

    public bool Italic { get; set; }
}

internal sealed class MetafilePath : List<string>
{
    public bool NativePolygonFill { get; set; }
    public Dictionary<int,double[]> NativeCubics { get; }=new Dictionary<int,double[]>();
    public Dictionary<int,(double X,double Y)> NativePoints { get; }=new Dictionary<int,(double X,double Y)>();
    public MetafilePath() { }
    public MetafilePath(MetafilePath source):base(source) { NativePolygonFill=source.NativePolygonFill;foreach(var pair in source.NativeCubics)NativeCubics[pair.Key]=pair.Value;foreach(var pair in source.NativePoints)NativePoints[pair.Key]=pair.Value; }
    public new void AddRange(IEnumerable<string> source)
    {
        if(source is MetafilePath path){foreach(var pair in path.NativeCubics)NativeCubics[Count+pair.Key]=pair.Value;foreach(var pair in path.NativePoints)NativePoints[Count+pair.Key]=pair.Value;}
        base.AddRange(source);
    }
}

internal sealed class DrawState
{
    public PenObject? StyledPen { get; set; }
    public long CosmeticPhase { get; set; }
    public string? ResolvedBrushFill { get; set; }
    public int BackgroundMode { get; set; } = 2;
    public string BackgroundColor { get; set; } = "#ffffff";
    public int BrushOrgX { get; set; }
    public int BrushOrgY { get; set; }
    public int MapMode { get; set; } = 1;
    public bool IsotropicDirty { get; set; }
    public double LogicalCurrentX { get; set; }
    public double LogicalCurrentY { get; set; }
    public bool PathFigureClosed { get; set; }
    public bool ClockwiseShapes { get; set; }
    public MetafilePath? SelectedPath { get; set; }
    public double MiterLimit { get; set; } = 10;

    public PenObject Pen { get; set; } = new();

    public BrushObject Brush { get; set; } = new();

    public FontObject Font { get; set; } = new();

    public string TextColor { get; set; } = "#000000";

    public double CurrentX { get; set; }

    public double CurrentY { get; set; }

    public double WindowOrgX { get; set; }

    public double WindowOrgY { get; set; }

    public double WindowExtX { get; set; } = 1;

    public double WindowExtY { get; set; } = 1;

    public double ViewportOrgX { get; set; }

    public double ViewportOrgY { get; set; }

    public double ViewportExtX { get; set; } = 1;

    public double ViewportExtY { get; set; } = 1;

    public Transform WorldTransform { get; set; } = new();
    public bool AdvancedCoordinates { get; set; }

    public string FillRule { get; set; } = "evenodd";

    public string? ActiveClipId { get; set; }
    public string? ActiveMaskId { get; set; }
    public string? MetaMaskId { get; set; }

    public MetafilePath? CurrentPath { get; set; }

    public double? PathStartX { get; set; }

    public double? PathStartY { get; set; }
    public double? PathEndX { get; set; }
    public double? PathEndY { get; set; }
}

internal sealed class ViewBox
{
    public double X { get; set; }

    public double Y { get; set; }

    public double Width { get; set; }

    public double Height { get; set; }
}

internal sealed class BoundsBuilder
{
    private double _left = double.PositiveInfinity;
    private double _top = double.PositiveInfinity;
    private double _right = double.NegativeInfinity;
    private double _bottom = double.NegativeInfinity;

    public bool HasValue { get; private set; }

    public void Add(double x, double y)
    {
        if (double.IsNaN(x) || double.IsInfinity(x) || double.IsNaN(y) || double.IsInfinity(y))
            return;

        _left = Math.Min(_left, x);
        _top = Math.Min(_top, y);
        _right = Math.Max(_right, x);
        _bottom = Math.Max(_bottom, y);
        HasValue = true;
    }

    public void Add(IEnumerable<(double X, double Y)> points)
    {
        foreach (var point in points)
            Add(point.X, point.Y);
    }

    public ViewBox ToViewBox()
    {
        return new ViewBox
        {
            X = _left,
            Y = _top,
            Width = Math.Max(1, _right - _left),
            Height = Math.Max(1, _bottom - _top),
        };
    }
}

internal readonly struct EmfRecord
{
    public EmfRecord(uint type, int offset, int size)
    {
        Type = type;
        Offset = offset;
        Size = size;
    }

    public uint Type { get; }

    public int Offset { get; }

    public int Size { get; }
}

internal readonly struct WmfRecord
{
    public WmfRecord(ushort type, int offset, int sizeBytes)
    {
        Type = type;
        Offset = offset;
        SizeBytes = sizeBytes;
    }

    public ushort Type { get; }

    public int Offset { get; }

    public int SizeBytes { get; }
}

internal sealed class Transform
{
    public double M11 { get; set; }

    public double M12 { get; set; }

    public double M21 { get; set; }

    public double M22 { get; set; }

    public double Dx { get; set; }

    public double Dy { get; set; }
}

internal enum PathPaintMode
{
    Fill,
    Stroke,
    Paint,
}

internal static class EMR
{
    public const uint OffsetClipRgn = 0x001a;
    public const uint SetMetaRgn = 0x001c;
    public const uint ExtSelectClipRgn = 0x004b;
    public const uint ExcludeClipRect = 0x001d;
    public const uint IntersectClipRect = 0x001e;
    public const uint AngleArc = 0x0029;
    public const uint SetMiterLimit = 0x003a;
    public const uint Header = 0x0001;
    public const uint Eof = 0x000e;
    public const uint SetWindowExtEx = 0x0009;
    public const uint SetWindowOrgEx = 0x000a;
    public const uint SetViewportExtEx = 0x000b;
    public const uint SetViewportOrgEx = 0x000c;
    public const uint SetMapMode = 0x0011;
    public const uint SetBrushOrgEx = 0x000d;
    public const uint SetBkMode = 0x0012;
    public const uint SetBkColor = 0x0019;
    public const uint SetPixelV = 0x000f;
    public const uint FillRgn = 0x0047;
    public const uint PaintRgn = 0x004a;
    public const uint ScaleViewportExtEx = 0x001f;
    public const uint ScaleWindowExtEx = 0x0020;
    public const uint SetPolyFillMode = 0x0013;
    public const uint SetTextColor = 0x0018;
    public const uint SaveDc = 0x0021;
    public const uint RestoreDc = 0x0022;
    public const uint SetWorldTransform = 0x0023;
    public const uint ModifyWorldTransform = 0x0024;
    public const uint BeginPath = 0x003b;
    public const uint EndPath = 0x003c;
    public const uint AbortPath = 0x0044;
    public const uint FlattenPath = 0x0041;
    public const uint WidenPath = 0x0042;
    public const uint CloseFigure = 0x003d;
    public const uint FillPath = 0x003e;
    public const uint StrokeAndFillPath = 0x003f;
    public const uint StrokePath = 0x0040;
    public const uint SelectClipPath = 0x0043;
    public const uint MoveToEx = 0x001b;
    public const uint LineTo = 0x0036;
    public const uint PolylineTo = 0x0006;
    public const uint PolyBezier = 0x0002;
    public const uint PolyBezierTo = 0x0005;
    public const uint PolyBezier16 = 0x0055;
    public const uint PolyBezierTo16 = 0x0058;
    public const uint PolylineTo16 = 0x0059;
    public const uint PolyDraw16 = 0x005c;
    public const uint PolyDraw = 0x0038;
    public const uint SelectObject = 0x0025;
    public const uint CreatePen = 0x0026;
    public const uint CreateBrushIndirect = 0x0027;
    public const uint DeleteObject = 0x0028;
    public const uint Rectangle = 0x002b;
    public const uint RoundRect = 0x002c;
    public const uint Arc = 0x002d;
    public const uint Chord = 0x002e;
    public const uint Pie = 0x002f;
    public const uint ArcTo = 0x0037;
    public const uint SetArcDirection = 0x0039;
    public const uint Ellipse = 0x002a;
    public const uint Polygon16 = 0x0056;
    public const uint Polygon = 0x0003;
    public const uint Polyline = 0x0004;
    public const uint Polyline16 = 0x0057;
    public const uint PolyPolyline16 = 0x005a;
    public const uint PolyPolygon16 = 0x005b;
    public const uint PolyPolyline = 0x0007;
    public const uint PolyPolygon = 0x0008;
    public const uint StretchDiBits = 0x0051;
    public const uint ExtCreateFontIndirectW = 0x0052;
    public const uint ExtTextOutW = 0x0054;
    public const uint ExtCreatePen = 0x005f;
}

internal static class META
{
    public const ushort OffsetClipRgn = 0x0220;
    public const ushort ExcludeClipRect = 0x0415;
    public const ushort IntersectClipRect = 0x0416;
    public const ushort Escape = 0x0626;
    public const ushort SetWindowOrg = 0x020b;
    public const ushort SetWindowExt = 0x020c;
    public const ushort SetPolyFillMode = 0x0106;
    public const ushort DeleteObject = 0x01f0;
    public const ushort CreateBrushIndirect = 0x02fc;
    public const ushort CreatePenIndirect = 0x02fa;
    public const ushort SelectObject = 0x012d;
    public const ushort MoveTo = 0x0214;
    public const ushort LineTo = 0x0213;
    public const ushort Polygon = 0x0324;
    public const ushort Polyline = 0x0325;
    public const ushort PolyPolygon = 0x0538;
    public const ushort Rectangle = 0x041b;
    public const ushort RoundRect = 0x061c;
    public const ushort Arc = 0x0817;
    public const ushort Chord = 0x0830;
    public const ushort Pie = 0x081a;
    public const ushort Ellipse = 0x0418;
    public const ushort StretchDib = 0x0f43;
}

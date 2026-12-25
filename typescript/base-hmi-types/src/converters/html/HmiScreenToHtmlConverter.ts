import { iconFont } from "./IconFont.g.js";
import { officeChartSvg, officeSheetHtml } from "./OfficeChart.js";
import { applyColorKey } from "../../images/converters/color-key.js";
import { alarmToolbarIcon, performanceToolbarIcon } from "./AlarmToolbarIcon.js";
import { HmiAlarmColumn, HmiAlarmColumnType, HmiAlarmToolbarButton, HmiAlarmToolbarButtonType, HmiToolbarPosition, HmiAlarmSourceType, HmiSystemDiagnosisViewType } from "../../screens/controls.js";
import { HmiRecipeToHtmlConverter } from "./HmiRecipeToHtmlConverter.js";
import { HmiCharacterScreen } from "../../screens/screen/HmiCharacterScreen.js";
import { formatScaleLabel } from "./format-scale-label.js";
import { nativeBarSigmaRampFactors } from "./bar-sigma-ramp.generated.js";
import { IHmiProject } from "../../projects/IHmiProject.js";
import { HmiProjectItemKind } from "../../projects/HmiProjectItemKind.js";
import { HmiListRangeType, HmiTextList, HmiTextListEntry, HmiTextListEntryType } from "../../text-graphic-lists/HmiTextList.js";
import { HmiGraphicList } from "../../text-graphic-lists/HmiGraphicList.js";
import { HmiMultilingualText } from "../../common/HmiMultilingualText.js";
import { HmiImage } from "../../images/HmiImage.js";
import { HmiImageType } from "../../images/HmiImageType.js";
import { MetafileToSvgRenderer } from "../../images/converters/metafile-to-svg-renderer.js";
import { TiffToPngRenderer } from "../../images/converters/tiff-to-png-renderer.js";
import { hasDibExtension, wrapPackedDib } from "../../images/converters/packed-dib-bitmap.js";
import { SymbolLibraryMetafileColorizer } from "../../images/converters/symbol-library-metafile-colorizer.js";
import { HmiSymbolLibraryFillColorMode } from "../../screens/base/HmiSymbolLibraryEnums.js";
import { SymbolLibraryMetafileTransformer } from "../../images/converters/symbol-library-metafile-transformer.js";
import { tryOverrideSvgImageAspectRatio } from "../../images/converters/svg-image-aspect-ratio.js";
import { HmiProjectSoftwareType } from "../../projects/HmiProjectSoftwareType.js";
import { HmiColor, hmiColorFromArgb } from "../../screens/base/HmiColor.js";
import { HmiChildCoordinateSpace } from "../../screens/base/HmiChildCoordinateSpace.js";
import { HmiFaceplateContainer } from "../../screens/base/HmiFaceplateContainer.js";
import { HmiFaceplateType } from "../../screens/base/HmiFaceplateType.js";
import type { HmiFaceplateInterfaceMember } from "../../screens/base/HmiFaceplateInterfaceMember.js";
import { HmiHtmlReferenceResolver, isScreenInStack, ordinalIgnoreCaseKey, resolveScreenWindowTarget } from "./HmiHtmlReferences.js";
import { HmiFaceplateInterfaceValue } from "../../screens/base/HmiFaceplateInterfaceValue.js";
import { HmiContainerBase } from "../../screens/base/HmiContainerBase.js";
import { HmiCustomWidgetContainer } from "../../screens/base/HmiCustomWidgetContainer.js";
import { HmiDynamicSvg } from "../../screens/base/HmiDynamicSvg.js";
import { HmiDotNetControlContainer } from "../../screens/base/HmiDotNetControlContainer.js";
import { HmiFont } from "../../screens/base/HmiFont.js";
import { HmiFillAnimation } from "../../screens/base/HmiFillAnimation.js";
import { HmiFillDirection } from "../../screens/base/HmiFillDirection.js";
import { HmiFillPattern } from "../../screens/base/HmiFillPattern.js";
import { HmiFillPatternAlignment } from "../../screens/base/HmiFillPatternAlignment.js";
import { HmiGradientDirection } from "../../screens/base/HmiGradientDirection.js";
import { HmiGroup } from "../../screens/base/HmiGroup.js";
import { HmiHorizontalAlignment } from "../../screens/base/HmiHorizontalAlignment.js";
import { HmiImageSource, HmiImageSourceKind } from "../../screens/base/HmiImageSource.js";
import { HmiBackgroundImageLayout } from "../../screens/base/HmiBackgroundImageLayout.js";
import { HmiLayoutContainerBase } from "../../screens/base/HmiLayoutContainerBase.js";
import { HmiLineStyle } from "../../screens/base/HmiLineStyle.js";
import { HmiLineCap } from "../../screens/base/HmiLineCap.js";
import { HmiLineJoin } from "../../screens/base/HmiLineJoin.js";
import { HmiListDividerStyle } from "../../screens/base/HmiListDividerStyle.js";
import { HmiLineMarker } from "../../screens/base/HmiLineMarker.js";
import { HmiTrendPen } from "../../screens/base/HmiTrendPen.js";
import { HmiTrendValueAxis } from "../../screens/base/HmiTrendValueAxis.js";
import { HmiTrendXValueAxis } from "../../screens/base/HmiTrendXValueAxis.js";
import { HmiTrendWindow } from "../../screens/base/HmiTrendWindow.js";
import { HmiTrendTimeAxis } from "../../screens/base/HmiTrendTimeAxis.js";
import { HmiTrendControlBase } from "../../screens/base/HmiTrendControlBase.js";
import { HmiTrendChartStyle } from "../../screens/base/HmiTrendChartStyle.js";
import { HmiFunctionTrendControl } from "../../screens/controls/HmiFunctionTrendControl.js";
import { HmiTrendCompanion } from "../../screens/controls/HmiTrendCompanion.js";
import { HmiPaintedScreenItemBase } from "../../screens/base/HmiPaintedScreenItemBase.js";
import { HmiOcxControl } from "../../screens/base/HmiOcxControl.js";
import { staticProperty, getStaticValue, getStaticValueOrDefault, HmiBlinkProperty, HmiBlinkRate, HmiExpressionProperty, HmiFaceplateInterfaceProperty, HmiTagProperty, HmiProperty, HmiPropertyKind } from "../../screens/base/HmiProperty.js";
import type { HmiDynamicProperty } from "../../screens/base/HmiProperty.js";
import { HmiInputOutputMode, evaluateHmiValueMapping, getHmiMappingFlashPeriodMilliseconds } from "../../screens/base/HmiPropertyBindingSettings.js";
import { HmiScreenBase } from "../../screens/base/HmiScreenBase.js";
import { HmiScreenItemBase } from "../../screens/base/HmiScreenItemBase.js";
import { HmiSymbolContainer } from "../../screens/base/HmiSymbolContainer.js";
import { HmiSymbolFlipMode } from "../../screens/base/HmiSymbolFlipMode.js";
import { HmiSymbolLibraryControl } from "../../screens/base/HmiSymbolLibraryControl.js";
import {
  HmiSymbolLibraryBackFillStyle,
  HmiSymbolLibraryBlinkMode,
  HmiSymbolLibraryBlinkSpeed,
  HmiSymbolLibraryRasterLayout,
  HmiSymbolLibraryFlip,
  HmiSymbolLibraryRotation,
} from "../../screens/base/HmiSymbolLibraryEnums.js";
import { HmiVerticalAlignment } from "../../screens/base/HmiVerticalAlignment.js";
import { HmiWindowBase } from "../../screens/base/HmiWindowBase.js";
import { HmiAlarmControl } from "../../screens/controls/HmiAlarmControl.js";
import type { HmiAlarmColumnSet } from "../../screens/controls/HmiAlarmColumnSet.js";
import { HmiAlarmLineControl } from "../../screens/controls/HmiAlarmLineControl.js";
import { HmiAlarmListMode } from "../../screens/controls/HmiAlarmListMode.js";
import { HmiAlarmViewKind } from "../../screens/controls/HmiAlarmViewKind.js";
import { HmiArrowIndicator } from "../../screens/widgets/HmiArrowIndicator.js";
import { HmiAlarmIndicator } from "../../screens/widgets/HmiAlarmIndicator.js";
import { HmiAlarmIndicatorState } from "../../screens/widgets/HmiAlarmIndicatorState.js";
import { HmiScreenWindow } from "../../screens/screen/HmiScreenWindow.js";
import { HmiCircle } from "../../screens/shapes/HmiCircle.js";
import { HmiCircularArc } from "../../screens/shapes/HmiCircularArc.js";
import { HmiCircleSegment } from "../../screens/shapes/HmiCircleSegment.js";
import { HmiEllipse } from "../../screens/shapes/HmiEllipse.js";
import { HmiEllipticalArc } from "../../screens/shapes/HmiEllipticalArc.js";
import { HmiEllipseSegment } from "../../screens/shapes/HmiEllipseSegment.js";
import { HmiGraphicView } from "../../screens/shapes/HmiGraphicView.js";
import { HmiLine } from "../../screens/shapes/HmiLine.js";
import { HmiPoint } from "../../screens/shapes/HmiPoint.js";
import { HmiPointBasedShapeBase } from "../../screens/shapes/HmiPointBasedShapeBase.js";
import { HmiPointCoordinateSpace } from "../../screens/shapes/HmiPointCoordinateSpace.js";
import { HmiPolygon } from "../../screens/shapes/HmiPolygon.js";
import { HmiPolyline } from "../../screens/shapes/HmiPolyline.js";
import { HmiRectangle } from "../../screens/shapes/HmiRectangle.js";
import { HmiShapeBase } from "../../screens/shapes/HmiShapeBase.js";
import { HmiCentricShapeBase } from "../../screens/shapes/HmiCentricShapeBase.js";
import { HmiText } from "../../screens/shapes/HmiText.js";
import { HmiUnkown } from "../../screens/shapes/HmiUnkown.js";
import { HmiTouchArea } from "../../screens/widgets/HmiTouchArea.js";
import { HmiButton } from "../../screens/widgets/HmiButton.js";
import { HmiButtonBase } from "../../screens/widgets/HmiButtonBase.js";
import { HmiBar, HmiBarFillStyle, HmiBarValueMapping } from "../../screens/widgets/HmiBar.js";
import { HmiDisabledImageMode } from "../../screens/widgets/HmiDisabledImageMode.js";
import { HmiState } from "../../screens/widgets/HmiState.js";
import type { HmiPictureColorKey } from "../../screens/widgets/HmiPictureColorKey.js";
import { HmiStateTriggerMode } from "../../screens/widgets/HmiStateTriggerMode.js";
import { HmiStateValueComparison } from "../../screens/widgets/HmiStateValueComparison.js";
import { HmiCheckBoxGroup } from "../../screens/widgets/HmiCheckBoxGroup.js";
import { HmiDateTimeField } from "../../screens/widgets/HmiDateTimeField.js";
import { HmiClock } from "../../screens/widgets/HmiClock.js";
import { HmiComboBox } from "../../screens/widgets/HmiComboBox.js";
import { HmiGauge } from "../../screens/widgets/HmiGauge.js";
import { HmiButtonShape } from "../../screens/widgets/HmiButtonShape.js";
import { HmiButtonType } from "../../screens/widgets/HmiButtonType.js";
import { HmiIOField } from "../../screens/widgets/HmiIOField.js";
import { HmiLabel } from "../../screens/widgets/HmiLabel.js";
import { HmiListBox } from "../../screens/widgets/HmiListBox.js";
import { HmiRadioButtonGroup } from "../../screens/widgets/HmiRadioButtonGroup.js";
import { HmiScale } from "../../screens/widgets/HmiScale.js";
import { HmiScaleWidgetBase } from "../../screens/widgets/HmiScaleWidgetBase.js";
import { HmiTickDirection } from "../../screens/widgets/HmiTickDirection.js";
import { type HmiThreshold, HmiThresholdLimitSide, HmiThresholdValueMode } from "../../screens/widgets/HmiThreshold.js";
import { HmiSelectionGroupBase, HmiSelectionGroupItem } from "../../screens/widgets/HmiSelectionGroupBase.js";
import { HmiSwitchType } from "../../screens/widgets/HmiSwitchType.js";
import { HmiSymbolicIOField } from "../../screens/widgets/HmiSymbolicIOField.js";
import { HmiTextListSort } from "../../screens/widgets/HmiTextListSort.js";
import { tryWindowsCultureName } from "../wincc-ml/WinCcMlLocales.js";
import { HmiSlider } from "../../screens/widgets/HmiSlider.js";
import { HmiTextBox } from "../../screens/widgets/HmiTextBox.js";
import { HmiToggleSwitch } from "../../screens/widgets/HmiToggleSwitch.js";
import { HmiWidgetBase } from "../../screens/widgets/HmiWidgetBase.js";
import { HmiTextWidgetBase } from "../../screens/widgets/HmiTextWidgetBase.js";
import { HmiDefaultProfiles } from "../../screens/defaults/HmiDefaultProfiles.js";
import { HmiEffectivePropertyResolver } from "../../screens/defaults/HmiEffectivePropertyResolver.js";
import { HmiDefaultProfile } from "../../screens/defaults/HmiDefaultProfile.js";
import { HmiHtmlConvertOptions, HmiHtmlItemDiagnostic, HmiTagLimitState } from "./HmiHtmlConvertOptions.js";
import { hmiHtmlCommonStyle } from "./HmiHtmlCommonStyle.generated.js";
import { hmiHtmlRuntimeModuleScript } from "./HmiHtmlRuntimeModule.generated.js";
import { HmiTrendControl } from "../../screens/controls/HmiTrendControl.js";
import { HmiDataGridControl } from "../../screens/controls/HmiDataGridControl.js";
import { HmiOnlineTableCellValue, HmiOnlineTableControl, type HmiOnlineTableColumn, type HmiOnlineTableToolbarButton } from "../../screens/controls/HmiOnlineTableControl.js";
import { HmiPerformanceGanttControl, type HmiPerformanceGanttItem, type HmiPerformanceGanttToolbarButton } from "../../screens/controls/HmiPerformanceGanttControl.js";
import { HmiAuditTrailControl } from "../../screens/controls/HmiAuditTrailControl.js";
import { HmiAuditTrailViewKind } from "../../screens/controls/HmiAuditTrailViewKind.js";
import { HmiUserViewControl } from "../../screens/controls/HmiUserViewControl.js";
import { HmiStatusForceControl } from "../../screens/controls/HmiStatusForceControl.js";
import { HmiRecipeControl } from "../../screens/controls/HmiRecipeControl.js";
import { HmiNcPartProgramControl } from "../../screens/controls/HmiNcPartProgramControl.js";
import { HmiNcKeyboardControl } from "../../screens/controls/HmiNcKeyboardControl.js";
import { HmiDetailedParameterControl } from "../../screens/controls/HmiDetailedParameterControl.js";
import { HmiOverviewParameterControl } from "../../screens/controls/HmiOverviewParameterControl.js";
import { HmiParameterControlBase } from "../../screens/controls/HmiParameterControlBase.js";
import { HmiParameterColumn } from "../../screens/controls/HmiParameterColumn.js";
import { HmiRecipeViewKind } from "../../screens/controls/HmiRecipeViewKind.js";
import { HmiRadarChartControl } from "../../screens/controls/HmiRadarChartControl.js";
import { HmiProcessDiagnosisOverviewControl } from "../../screens/controls/HmiProcessDiagnosisOverviewControl.js";
import { HmiProcessDiagnosisPlcCodeViewerControl } from "../../screens/controls/HmiProcessDiagnosisPlcCodeViewerControl.js";
import { HmiProcessDiagnosisCriteriaAnalysisControl } from "../../screens/controls/HmiProcessDiagnosisCriteriaAnalysisControl.js";
import { HmiProcessDiagnosisGraphOverviewControl } from "../../screens/controls/HmiProcessDiagnosisGraphOverviewControl.js";
import { HmiSystemDiagnosisAppearance } from "../../screens/controls/HmiSystemDiagnosisAppearance.js";
import { HmiSystemDiagnosisControl } from "../../screens/controls/HmiSystemDiagnosisControl.js";
import { HmiSystemDiagnosisColumnType } from "../../screens/controls/HmiSystemDiagnosisColumnType.js";
import { HmiSystemDiagnosisViewKind } from "../../screens/controls/HmiSystemDiagnosisViewKind.js";
import { HmiMediaControl } from "../../screens/controls/HmiMediaControl.js";
import { HmiWebControl } from "../../screens/controls/HmiWebControl.js";
import { HmiInspectableScreenHtml, inspectHmiScreenAsync, layerInZoomRange } from "./HmiScreenInspection.js";

type ArcShape = HmiCircularArc | HmiEllipticalArc | HmiCircleSegment | HmiEllipseSegment;

function resolveDefaultProfile(project: IHmiProject | undefined): HmiDefaultProfile {
  switch (project?.info.hmiProjectSoftwareType) {
    case HmiProjectSoftwareType.WinCCAdvanced:
      return HmiDefaultProfiles.winCcAdvancedV21;
    case HmiProjectSoftwareType.WinCCUnified:
      return HmiDefaultProfiles.winCcUnifiedV21;
    default:
      return HmiDefaultProfiles.neutral;
  }
}

export class HmiScreenToHtmlConverter {
  private readonly keyedImages = new Map<string, Promise<string>>();

  async convertAsync(
    screen: HmiScreenBase,
    project?: IHmiProject,
    options: HmiHtmlConvertOptions = new HmiHtmlConvertOptions(),
    signal?: AbortSignal,
  ): Promise<string> {
    const context = new HmiHtmlConvertContext(options, new HmiEffectivePropertyResolver(resolveDefaultProfile(project)), 0, 0, undefined, undefined, new HmiHtmlReferenceResolver(project));
    return this.convertCoreAsync(screen, project, context, true, new Set<HmiScreenBase>(), "screen", false, signal);
  }

  /** Index interaction targets during rendering without inspecting hidden subtrees. */
  async convertRuntimeAsync(
    screen: HmiScreenBase,
    project?: IHmiProject,
    options: HmiHtmlConvertOptions = new HmiHtmlConvertOptions(),
    signal?: AbortSignal,
  ): Promise<{ html: string; modelsByKey: ReadonlyMap<string, object> }> {
    const modelsByKey = new Map<string, object>();
    const references = new HmiHtmlReferenceResolver(project, options, modelsByKey);
    const context = new HmiHtmlConvertContext(options, new HmiEffectivePropertyResolver(resolveDefaultProfile(project)), 0, 0, undefined, undefined, references);
    const html = await this.convertCoreAsync(screen, project, context, true, new Set<HmiScreenBase>(), "screen", true, signal);
    return { html, modelsByKey };
  }

  async convertInspectableAsync(
    screen: HmiScreenBase,
    project?: IHmiProject,
    options: HmiHtmlConvertOptions = new HmiHtmlConvertOptions(),
    signal?: AbortSignal,
  ): Promise<HmiInspectableScreenHtml> {
    const references = new HmiHtmlReferenceResolver(project, options);
    const inspection = await inspectHmiScreenAsync(screen, project, signal, references);
    const context = new HmiHtmlConvertContext(options, new HmiEffectivePropertyResolver(resolveDefaultProfile(project)), 0, 0, undefined, undefined, references);
    const html = await this.convertCoreAsync(screen, project, context, true, new Set<HmiScreenBase>(), "screen", true, signal);
    return { html, inspection };
  }

  private async convertCoreAsync(
    screen: HmiScreenBase,
    project: IHmiProject | undefined,
    context: HmiHtmlConvertContext,
    includeRuntime: boolean,
    screenStack: Set<HmiScreenBase>,
    key: string,
    includeInspectionAttributes: boolean,
    signal?: AbortSignal,
    zoomPercent = 100,
  ): Promise<string> {
    if (includeRuntime && screen instanceof HmiFaceplateType)
      context = context.withFaceplateInterfaceValues([], screen.interfaceProperties);

    if (screen instanceof HmiCharacterScreen) {
      const html = [context.options.includeMetaCharset ? '<meta charset="utf-8">' : '',
        `<section class="hmi-character-screen" aria-label="${escapeHtml(screen.name ?? "")}">`];
      for (const entry of screen.entries) {
        const text = entry.text.getText(context.options.cultureLcid);
        html.push(`<figure><figcaption>Entry ${escapeHtml(entry.id)}</figcaption><pre style="white-space:pre;overflow:auto;font:16px/1.4 monospace;padding:1em;background:#dce5bc;color:#182018;">`,
          escapeHtml(text).replaceAll("\uFFFC", '<span title="Unresolved field">&#9633;</span>'), '</pre></figure>');
      }
      return html.join("") + '</section>';
    }
    signal?.throwIfAborted();
    if (isScreenInStack(screen, screenStack, project)) {
      const placeholder = ["<div"];
      appendAttribute(placeholder, "class", context.options.missingScreenPlaceholderCssClass);
      appendAttribute(placeholder, "data-hmi-recursive-screen", screen.id ?? screen.name ?? "anonymous");
      placeholder.push(">Recursive screen reference: ", escapeHtml(screen.name ?? screen.id ?? "Unnamed screen"), "</div>");
      return placeholder.join("");
    }
    screenStack.add(screen);

    const html: string[] = [];
    try {
      if (includeRuntime && context.options.includeMetaCharset) {
        html.push("<meta charset=\"utf-8\">");
      }
      if (includeRuntime) {
        appendGlobalStyle(html);
      }
      if (includeRuntime) {
        appendRuntimeModule(html);
      }

      const backgroundImageUri = await resolveImageUri(screen.backgroundImage, project, signal, context.options.cultureLcid);
      html.push("<div");
      appendAttribute(html, "id", screen.name);
      appendAttribute(html, "data-background-image", screen.backgroundImage?.imageName ?? screen.backgroundImage?.imageId);
      appendStaticAttribute(html, "data-background-image-layout", screen.backgroundImageLayout);
      appendStaticAttribute(html, "data-fill-pattern-alignment", screen.fillPatternAlignment);
      if (includeInspectionAttributes) {
        context.references.runtimeModels?.set(key, screen);
        appendAttribute(html, "data-hmi-node-key", key);
      }
      html.push(" style=\"position: relative; overflow: hidden;");
      appendSize(html, getStaticValueOrDefault(screen.width, 0), getStaticValueOrDefault(screen.height, 0));
      appendScreenStyle(html, screen, backgroundImageUri);
      html.push('"');
      appendAttribute(html, "data-hmi-screen", "true");
      html.push(">");

      const template = await resolveTemplateAsync(screen, project, screenStack, signal, context.options);
      if (template !== undefined) {
        html.push(await this.convertCoreAsync(
          template,
          project,
          context,
          false,
          screenStack,
          `${key}/template`,
          includeInspectionAttributes,
          signal,
          zoomPercent,
        ));
      }

      const extendedZoom = context.options.useRuntimeLayerVisibility && (screen.sourceFormat === "TIA WinCC Unified" || screen.sourceProperties?.["WinCC.Picture.ExtendedZoomingEnable"] === "true");
      for (let layerIndex = 0; layerIndex < screen.layers.length; layerIndex++) {
        const layer = screen.layers[layerIndex];
        const inRange = !extendedZoom || layerInZoomRange(layer, zoomPercent);
        const visible = inRange && (resolveStaticValue(context.options.useRuntimeLayerVisibility ? layer.runtimeVisible ?? layer.visible : layer.visible, context, tryConvertFaceplateBooleanValue) ?? true);
        if (!context.options.includeInvisibleItems && !visible) {
          continue;
        }

        html.push("<div");
        appendAttribute(html, "id", layer.name);
        appendAttribute(html, "data-hmi-layer", "true");
        if (includeInspectionAttributes) {
          context.references.runtimeModels?.set(`${key}/layer:${layerIndex}`, layer);
          appendAttribute(html, "data-hmi-node-key", `${key}/layer:${layerIndex}`);
        }
        html.push(' style="position: absolute; inset: 0; pointer-events: none;' +
          (context.options.includeInvisibleItems && !visible ? 'opacity: 0.5;' : '') + '">');
        for (let itemIndex = 0; itemIndex < layer.items.length; itemIndex++) {
          await this.appendItemAsync(
            html,
            layer.items[itemIndex],
            project,
            context,
            screenStack,
            `${key}/layer:${layerIndex}/item:${itemIndex}`,
            includeInspectionAttributes,
            signal,
          );
        }
        html.push("</div>");
      }

      html.push("</div>");
      const result = html.join("");
      return includeRuntime && /font-family: FontAwesome;/i.test(result)
        ? result.replace("</style>", () => iconFont + "</style>") : result;
    } finally {
      screenStack.delete(screen);
    }
  }

  private async appendItemAsync(
    html: string[],
    item: HmiScreenItemBase,
    project: IHmiProject | undefined,
    context: HmiHtmlConvertContext,
    screenStack: Set<HmiScreenBase>,
    key: string,
    includeInspectionAttributes: boolean,
    signal?: AbortSignal,
  ): Promise<void> {
    if (item.isNonVisual) {
      reportItemDiagnostic(item, context, "NonVisual");
      return;
    }

    const canShowAutomatically = item instanceof HmiTrendCompanion &&
      resolveStaticValue(item.autoShow, context, tryConvertFaceplateBooleanValue) === true;
    if (!context.options.includeInvisibleItems && resolveStaticValue(item.visible, context, tryConvertFaceplateBooleanValue) === false && !canShowAutomatically) {
      reportItemDiagnostic(item, context, "Hidden");
      return;
    }
    context.references.runtimeModels?.set(key, item);
    context = context.withSourceFormat(item.sourceFormat).withNodeKey(includeInspectionAttributes ? key : undefined);

    const materializedReference = item.referenceObject?.materializedObject;
    if (materializedReference !== undefined && materializedReference !== item) {
      reportItemDiagnostic(item, context, "ReferenceObject");
      html.push("<div");
      appendCommonAttributes(html, item, context, undefined, "overflow: hidden;");
      appendAttribute(html, "class", "hmi-reference-object");
      appendAttribute(html, "data-hmi-reference-source", item.referenceObject?.source);
      html.push(">");
      const childContext = context.withPositionOffset(
        -getStaticValueOrDefault(materializedReference.x, 0) - context.positionOffsetX,
        -getStaticValueOrDefault(materializedReference.y, 0) - context.positionOffsetY,
      );
      await this.appendItemAsync(
        html,
        materializedReference,
        project,
        childContext,
        screenStack,
        `${key}/materialized`,
        includeInspectionAttributes,
        signal,
      );
      html.push("</div>");
      return;
    }

    if (item instanceof HmiToggleSwitch) {
      reportItemDiagnostic(item, context, "HmiToggleSwitch", false);
      await appendToggleSwitch(html, item, project, context, signal);
    } else if (item instanceof HmiCheckBoxGroup) {
      reportItemDiagnostic(item, context, "HmiCheckBoxGroup", false);
      await appendSelectionGroup(html, "hmi-checkbox-group", item, project, screenStack, context, signal);
    } else if (item instanceof HmiRadioButtonGroup) {
      reportItemDiagnostic(item, context, "HmiRadioButtonGroup", false);
      await appendSelectionGroup(html, "hmi-radio-button-group", item, project, screenStack, context, signal);
    } else if (item instanceof HmiComboBox) {
      reportItemDiagnostic(item, context, "HmiComboBox", false);
      await appendSelectionList(html, item, project, screenStack, context, signal);
    } else if (item instanceof HmiListBox) {
      reportItemDiagnostic(item, context, "HmiListBox", false);
      await appendSelectionList(html, item, project, screenStack, context, signal);
    } else if (item instanceof HmiButton) {
      reportItemDiagnostic(item, context, "HmiButton", false);
      await appendButton(html, item, project, context, signal);
    } else if (item instanceof HmiIOField) {
      reportItemDiagnostic(item, context, "HmiIOField", false);
      appendInput(html, item, context);
    } else if (item instanceof HmiSymbolicIOField) {
      reportItemDiagnostic(item, context, "HmiSymbolicIOField", false);
      await appendSymbolicInput(html, item, project, screenStack, context, signal);
    } else if (item instanceof HmiTextBox) {
      reportItemDiagnostic(item, context, "HmiTextBox", false);
      appendTextBox(html, item, context);
    } else if (item instanceof HmiLabel || item instanceof HmiText) {
      reportItemDiagnostic(item, context, item instanceof HmiLabel ? "HmiLabel" : "HmiText", false);
      appendTextBlock(html, item, item.text, context);
    } else if (item instanceof HmiGraphicView) {
      reportItemDiagnostic(item, context, "HmiGraphicView", false);
      await this.appendGraphicViewAsync(html, item, project, context, signal);
    } else if (item instanceof HmiRectangle) {
      reportItemDiagnostic(item, context, "HmiRectangle", false);
      appendRectangle(html, item, context);
    } else if (item instanceof HmiLine) {
      reportItemDiagnostic(item, context, "HmiLine", false);
      appendLine(html, item, context);
    } else if (item instanceof HmiPolyline) {
      reportItemDiagnostic(item, context, "HmiPolyline", false);
      appendPointShape(html, item, "polyline", false, context);
    } else if (item instanceof HmiPolygon) {
      reportItemDiagnostic(item, context, "HmiPolygon", false);
      appendPointShape(html, item, "polygon", true, context);
    } else if (item instanceof HmiCircleSegment) {
      reportItemDiagnostic(item, context, "HmiCircleSegment", false);
      appendCircularSegment(html, item, context);
    } else if (item instanceof HmiEllipseSegment) {
      reportItemDiagnostic(item, context, "HmiEllipseSegment", false);
      appendEllipticalSegment(html, item, context);
    } else if (item instanceof HmiCircularArc) {
      reportItemDiagnostic(item, context, "HmiCircularArc", false);
      appendCircularArc(html, item, context);
    } else if (item instanceof HmiEllipticalArc) {
      reportItemDiagnostic(item, context, "HmiEllipticalArc", false);
      appendEllipticalArc(html, item, context);
    } else if (item instanceof HmiCircle) {
      reportItemDiagnostic(item, context, "HmiCircle", false);
      appendCircle(html, item, context);
    } else if (item instanceof HmiEllipse) {
      reportItemDiagnostic(item, context, "HmiEllipse", false);
      appendEllipse(html, item, context);
    } else if (item instanceof HmiDynamicSvg) {
      reportItemDiagnostic(item, context, "HmiDynamicSvg", false);
      appendDynamicSvg(html, item, context);
    } else if (item instanceof HmiSlider) {
      reportItemDiagnostic(item, context, "HmiSlider", false);
      appendSlider(html, item, context);
    } else if (item instanceof HmiBar) {
      reportItemDiagnostic(item, context, "HmiBar", false);
      appendBar(html, item, context);
    } else if (item instanceof HmiScale) {
      reportItemDiagnostic(item, context, "HmiScale", false);
      appendScale(html, item, context);
    } else if (item instanceof HmiDateTimeField) {
      reportItemDiagnostic(item, context, "HmiDateTimeField", false);
      appendDateTimeField(html, item, context);
    } else if (item instanceof HmiClock) {
      reportItemDiagnostic(item, context, "HmiClock", false);
      appendClock(html, item, context);
    } else if (item instanceof HmiArrowIndicator) {
      reportItemDiagnostic(item, context, "HmiArrowIndicator", false);
      appendArrowIndicator(html, item, context);
    } else if (item instanceof HmiAlarmIndicator) {
      reportItemDiagnostic(item, context, "HmiAlarmIndicator", false);
      appendAlarmIndicator(html, item, context);
    } else if (item instanceof HmiGauge) {
      reportItemDiagnostic(item, context, "HmiGauge", false);
      appendGauge(html, item, context);
    } else if (item instanceof HmiTrendCompanion) {
      reportItemDiagnostic(item, context, "HmiTrendCompanion", false);
      appendTrendCompanion(html, item, context);
    } else if (item instanceof HmiTrendControlBase) {
      reportItemDiagnostic(item, context, "HmiTrendControlBase", false);
      appendTrendControl(html, item, context);
    } else if (item instanceof HmiSymbolContainer) {
      reportItemDiagnostic(item, context, "HmiSymbolContainer", false);
      await this.appendSymbolContainerAsync(html, item, project, context, screenStack, key, includeInspectionAttributes, signal);
    } else if (item instanceof HmiSymbolLibraryControl) {
      reportItemDiagnostic(item, context, "HmiSymbolLibraryControl", false);
      appendSymbolLibraryControl(html, item, context);
    } else if (item instanceof HmiGroup) {
      reportItemDiagnostic(item, context, "HmiGroup", false);
      if (item.isLogicGrouping) {
        for (let childIndex = 0; childIndex < item.items.length; childIndex++) {
          await this.appendItemAsync(
            html,
            item.items[childIndex],
            project,
            context,
            screenStack,
            `${key}/item:${childIndex}`,
            includeInspectionAttributes,
            signal,
          );
        }
      } else {
        await this.appendContainerAsync(html, item, item.items, project, context, screenStack, key, includeInspectionAttributes, signal);
      }
    } else if (item instanceof HmiOcxControl) {
      reportItemDiagnostic(item, context, "HmiOcxControl", false);
      await this.appendOcxControlAsync(html, item, project, context, screenStack, key, includeInspectionAttributes, signal);
    } else if (item instanceof HmiDotNetControlContainer) {
      reportItemDiagnostic(item, context, "HmiDotNetControlContainer", false);
      await this.appendDotNetControlAsync(html, item, project, context, screenStack, key, includeInspectionAttributes, signal);
    } else if (item instanceof HmiUserViewControl) {
      reportItemDiagnostic(item, context, "HmiUserViewControl", false);
      appendUserViewControl(html, item, context);
      const childContext = item.childCoordinateSpace === HmiChildCoordinateSpace.ScreenAbsolute
        ? context.withPositionOffset(-getStaticValueOrDefault(item.x, 0), -getStaticValueOrDefault(item.y, 0)) : context;
      for (let childIndex = 0; childIndex < item.items.length; childIndex++) {
        await this.appendItemAsync(html, item.items[childIndex], project, childContext, screenStack,
          `${key}/item:${childIndex}`, includeInspectionAttributes, signal);
      }
      html.push("</div>");
    } else if (item instanceof HmiLayoutContainerBase) {
      reportItemDiagnostic(item, context, "HmiLayoutContainerBase", false);
      await this.appendContainerAsync(html, item, item.items, project, context, screenStack, key, includeInspectionAttributes, signal);
    } else if (item instanceof HmiFaceplateContainer) {
      reportItemDiagnostic(item, context, "HmiFaceplateContainer", false);
      await this.appendFaceplateContainerAsync(html, item, project, context, screenStack, key, includeInspectionAttributes, signal);
    } else if (item instanceof HmiContainerBase) {
      reportItemDiagnostic(item, context, "HmiContainerBase", false);
      await this.appendContainerAsync(html, item, item.items, project, context, screenStack, key, includeInspectionAttributes, signal);
    } else if (item instanceof HmiScreenWindow) {
      reportItemDiagnostic(item, context, "HmiScreenWindow", false);
      await this.appendScreenWindowAsync(html, item, project, context, screenStack, key, includeInspectionAttributes, signal);
    } else if (item instanceof HmiOnlineTableControl) {
      reportItemDiagnostic(item, context, "HmiOnlineTableControl", false);
      appendOnlineTableControl(html, item, context);
    } else if (item instanceof HmiPerformanceGanttControl) {
      reportItemDiagnostic(item, context, "HmiPerformanceGanttControl", false);
      appendPerformanceGanttControl(html, item, context);
    } else if (item instanceof HmiDataGridControl) {
      reportItemDiagnostic(item, context, "HmiDataGridControl", false);
      appendDataGridControl(html, item, context);
    } else if (item instanceof HmiOverviewParameterControl) {
      reportItemDiagnostic(item, context, "HmiOverviewParameterControl", false);
      await appendOverviewParameterControl(html, item, context, project, signal);
    } else if (item instanceof HmiDetailedParameterControl) {
      reportItemDiagnostic(item, context, "HmiDetailedParameterControl", false);
      await appendDetailedParameterControl(html, item, context, project, signal);
    } else if (item instanceof HmiStatusForceControl) {
      reportItemDiagnostic(item, context, "HmiStatusForceControl", false);
      appendStatusForceControl(html, item, context);
    } else if (item instanceof HmiRecipeControl) {
      reportItemDiagnostic(item, context, "HmiRecipeControl", false);
      appendRecipeControl(html, item, context);
    } else if (item instanceof HmiAuditTrailControl) {
      reportItemDiagnostic(item, context, "HmiAuditTrailControl", false);
      appendAuditTrailControl(html, item, context);
    } else if (item instanceof HmiRadarChartControl) {
      reportItemDiagnostic(item, context, "HmiRadarChartControl", false);
      appendRadarChartControl(html, item, context);
    } else if (item instanceof HmiProcessDiagnosisOverviewControl) {
      reportItemDiagnostic(item, context, "HmiProcessDiagnosisOverviewControl", false);
      appendProcessDiagnosisControl(html, item, "Overview", "Process diagnosis overview", context);
    } else if (item instanceof HmiProcessDiagnosisPlcCodeViewerControl) {
      reportItemDiagnostic(item, context, "HmiProcessDiagnosisPlcCodeViewerControl", false);
      appendProcessDiagnosisControl(html, item, "PlcCodeViewer", "PLC code viewer", context);
    } else if (item instanceof HmiProcessDiagnosisCriteriaAnalysisControl) {
      reportItemDiagnostic(item, context, "HmiProcessDiagnosisCriteriaAnalysisControl", false);
      appendProcessDiagnosisControl(html, item, "CriteriaAnalysis", "Criteria analysis", context);
    } else if (item instanceof HmiProcessDiagnosisGraphOverviewControl) {
      reportItemDiagnostic(item, context, "HmiProcessDiagnosisGraphOverviewControl", false);
      appendGraphOverviewControl(html, item, context);
    } else if (item instanceof HmiSystemDiagnosisControl) {
      reportItemDiagnostic(item, context, "HmiSystemDiagnosisControl", false);
      appendSystemDiagnosisControl(html, item, context);
    } else if (item instanceof HmiMediaControl) {
      reportItemDiagnostic(item, context, "HmiMediaControl", false);
      appendMediaControl(html, item, context);
    } else if (item instanceof HmiNcPartProgramControl) {
      reportItemDiagnostic(item, context, "HmiNcPartProgramControl", false);
      appendNcPartProgramControl(html, item, context);
    } else if (item instanceof HmiNcKeyboardControl) {
      reportItemDiagnostic(item, context, "HmiNcKeyboardControl", false);
      appendNcKeyboardControl(html, item, context);
    } else if (item instanceof HmiWebControl) {
      reportItemDiagnostic(item, context, "HmiWebControl", false);
      await appendWebControl(html, item, context, project);
    } else if (item instanceof HmiAlarmLineControl) {
      reportItemDiagnostic(item, context, "HmiAlarmLineControl", false);
      appendAlarmLineControl(html, item, context);
    } else if (item instanceof HmiAlarmControl) {
      reportItemDiagnostic(item, context, "HmiAlarmControl", false);
      appendAlarmControl(html, item, context);
    } else if (item instanceof HmiTouchArea) {
      reportItemDiagnostic(item, context, "HmiTouchArea", false);
      appendDiv(html, item, undefined, undefined, context);
    } else if (item instanceof HmiUnkown) {
      reportItemDiagnostic(item, context, "UnknownPlaceholder", true);
      appendDiv(html, item, undefined, `Unkown:${item.type ?? ""}`, context);
    } else {
      reportItemDiagnostic(item, context, "UnsupportedPlaceholder", true);
      appendDiv(html, item, context.options.unsupportedItemPlaceholderCssClass, item.constructor.name, context);
    }
  }

  private async appendFaceplateContainerAsync(
    html: string[],
    faceplateContainer: HmiFaceplateContainer,
    project: IHmiProject | undefined,
    context: HmiHtmlConvertContext,
    screenStack: Set<HmiScreenBase>,
    key: string,
    includeInspectionAttributes: boolean,
    signal?: AbortSignal,
  ): Promise<void> {
    const resolved = context.options.faceplateResolver && !context.references.options
      ? await context.options.faceplateResolver(faceplateContainer, signal)
      : await context.references.resolveFaceplateAsync(faceplateContainer, signal);

    html.push("<div");
    const fit = faceplateContainer.fitToContainer === true;
    appendCommonAttributes(html, faceplateContainer, context, true, fit ? "overflow:hidden;" : null);
    html.push(">");
    if (resolveStaticValue(faceplateContainer.showTitle, context, tryConvertFaceplateBooleanValue)) {
      const titleStyle = ["position:absolute;inset:0 0 auto;z-index:1;overflow:hidden;white-space:nowrap;pointer-events:none;"];
      const culture = context.options.cultureLcid;
      if (faceplateContainer.headerFont) appendFont(titleStyle, faceplateContainer.headerFont.getForCulture(culture));
      const color = resolveStaticValue(faceplateContainer.captionColor, context, tryConvertFaceplateColorValue);
      const background = resolveStaticValue(faceplateContainer.captionBackgroundColor, context, tryConvertFaceplateColorValue);
      if (color) titleStyle.push("color:", colorToCss(color), ";");
      if (background) titleStyle.push("background-color:", colorToCss(background), ";");
      html.push("<div data-faceplate-title");
      appendAttribute(html, "style", titleStyle.join(""));
      html.push(">", escapeHtml(faceplateContainer.title?.getText(culture) ?? ""), "</div>");
    }
    if (!resolved) {
      html.push("<div");
      appendAttribute(html, "class", context.options.missingScreenPlaceholderCssClass);
      html.push(">", escapeHtml(faceplateContainer.faceplateName ?? faceplateContainer.faceplateId ?? "Missing faceplate"), "</div>");
    } else {
      const childContext = context.withFaceplateInterfaceValues(faceplateContainer.interfaceValues, resolved.interfaceProperties);
      const width = getStaticValueOrDefault(faceplateContainer.width, 0);
      const height = getStaticValueOrDefault(faceplateContainer.height, 0);
      const nativeWidth = getStaticValueOrDefault(resolved.width, 0);
      const nativeHeight = getStaticValueOrDefault(resolved.height, 0);
      const scale = fit && width > 0 && height > 0 && nativeWidth > 0 && nativeHeight > 0 &&
        (width !== nativeWidth || height !== nativeHeight);
      if (scale) {
        html.push(`<div style="transform-origin:top left;transform:scale(${toCss(width / nativeWidth)},${toCss(height / nativeHeight)});">`);
      }
      html.push(await this.convertCoreAsync(resolved, project, childContext, false, screenStack,
        `${key}/faceplate`, includeInspectionAttributes, signal));
      if (scale) html.push("</div>");
    }
    html.push("</div>");
  }

  private async appendSymbolContainerAsync(
    html: string[],
    symbolContainer: HmiSymbolContainer,
    project: IHmiProject | undefined,
    context: HmiHtmlConvertContext,
    screenStack: Set<HmiScreenBase>,
    key: string,
    includeInspectionAttributes: boolean,
    signal?: AbortSignal,
  ): Promise<void> {
    const image = getStaticValue(symbolContainer.image);
    const imageUri = await resolveImageUri(image, project, signal, context.options.cultureLcid);
    html.push("<div");
    appendSymbolAttributes(html, symbolContainer, context);
    html.push(">");
    if (imageUri?.trim()) {
      appendSymbolImage(html, symbolContainer, image, imageUri);
    }
    for (let childIndex = 0; childIndex < symbolContainer.items.length; childIndex++) {
      await this.appendItemAsync(
        html,
        symbolContainer.items[childIndex],
        project,
        context,
        screenStack,
        `${key}/item:${childIndex}`,
        includeInspectionAttributes,
        signal,
      );
    }
    html.push("</div>");
  }

  private async appendGraphicViewAsync(
    html: string[],
    graphicView: HmiGraphicView,
    project: IHmiProject | undefined,
    context: HmiHtmlConvertContext,
    signal?: AbortSignal,
  ): Promise<void> {
    const image = getStaticValue(graphicView.image);
    let imageUri = await resolveImageUri(image, project, signal, context.options.cultureLcid);
    if (!imageUri?.trim()) {
      const source = getStaticValue(graphicView.source);
      imageUri = resolveMetafileDataUri(source ?? "") ?? source;
    }

    const key = getStaticValue(graphicView.transparentColor);
    if (imageUri && key && getStaticValue(graphicView.useTransparentColor)) {
      const cacheKey = `${key.red},${key.green},${key.blue}:${imageUri}`;
      let keyed = this.keyedImages.get(cacheKey);
      if (!keyed) {
        if (this.keyedImages.size >= 24) this.keyedImages.delete(this.keyedImages.keys().next().value!);
        keyed = applyColorKey(imageUri, key);
        this.keyedImages.set(cacheKey, keyed);
      }
      imageUri = await keyed;
    }
    appendImage(html, graphicView, imageUri, context);
  }

  private async appendContainerAsync(
    html: string[],
    container: HmiScreenItemBase,
    items: readonly HmiScreenItemBase[],
    project: IHmiProject | undefined,
    context: HmiHtmlConvertContext,
    screenStack: Set<HmiScreenBase>,
    key: string,
    includeInspectionAttributes: boolean,
    signal?: AbortSignal,
  ): Promise<void> {
    const isEmptyCustomWidget = container instanceof HmiCustomWidgetContainer && items.length === 0;
    const customWidget = container instanceof HmiCustomWidgetContainer ? container : undefined;
    const hasWindowChrome = customWidget !== undefined && hasHostedWindowSettings(customWidget);
    html.push("<div");
    appendCommonAttributes(
      html,
      container,
      context,
      true,
      hasWindowChrome
        ? createHostedWindowStyle(customWidget)
        : isEmptyCustomWidget
        ? "display: flex; align-items: center; justify-content: center; overflow: hidden;"
        : undefined,
    );
    if (customWidget !== undefined) {
      appendAttribute(html, "data-hmi-custom-widget-type", container.constructor.name);
      appendStaticAttribute(html, "data-window-resizable", customWidget.resizable);
      appendStaticAttribute(html, "data-window-movable", customWidget.movable);
      appendStaticAttribute(html, "data-window-border", customWidget.showWindowBorder);
      appendStaticAttribute(html, "data-window-caption", customWidget.showCaption);
      appendStaticAttribute(html, "data-window-maximize", customWidget.showMaximizeButton);
      appendStaticAttribute(html, "data-window-close", customWidget.showCloseButton);
      appendStaticAttribute(html, "data-window-always-on-top", customWidget.alwaysOnTop);
      appendStaticAttribute(html, "data-hosted-application", customWidget.hostedApplication);
      appendStaticAttribute(html, "data-hosted-template", customWidget.hostedTemplate);
    }
    html.push(">");
    if (hasWindowChrome && getStaticValueOrDefault(customWidget.showCaption, false))
      appendHostedWindowCaption(html, customWidget);
    if (isEmptyCustomWidget && customWidget?.scene3D) {
      const model = customWidget.scene3D;
      html.push('<hmi-scene-3d style="display:block;width:100%;height:100%;overflow:hidden"');
      appendAttribute(html, "aria-label", model.fileName);
      appendAttribute(html, "data-model", model.dataUri);
      appendAttribute(html, "data-state", JSON.stringify(getStaticValue(customWidget.sceneState) ?? {objects:{}}));
      if (model.disableUserClick) html.push(" inert");
      html.push("></hmi-scene-3d>");
    } else if (isEmptyCustomWidget && customWidget?.scriptDiagnostics && context.options.scriptTrace) {
      const output = context.options.scriptTrace().map(message => escapeHtml(message)).join("");
      html.push('<pre class="hmi-script-trace" role="log" style="flex: 1 1 auto; min-height: 0; height: 100%; overflow: auto; margin: 0; padding: 4px; box-sizing: border-box; white-space: pre-wrap; overflow-wrap: anywhere; color: #141414; background: white; font: 13px/1.35 monospace;">',
        output, "</pre>");
    } else if (isEmptyCustomWidget && !hasWindowChrome) {
      const events = await context.options.simulatedWidgetEvents?.(customWidget!);
      if (events?.size) {
        const label = context.options.cultureLcid === 1031 ? "Ereignis simulieren" : "Simulate event";
        html.push('<div style="max-width:100%;max-height:100%;overflow:auto;box-sizing:border-box;padding:16px;background:#fff;color:#203530;border:1px solid #ccd8d4;border-radius:8px;font:16px/1.5 system-ui">',
          '<strong>', escapeHtml(container.name ?? ""), '</strong><div style="margin:4px 0 12px">', label, '</div>');
        for (const [name, {description, parameters}] of events) {
          html.push('<button type="button" style="display:block;width:100%;padding:8px 12px;margin:6px 0;text-align:left;background:#edf5f1;color:#154b38;border:1px solid #9abaa9;border-radius:5px;font:inherit;cursor:pointer"');
          appendAttribute(html, "data-widget-event", name);
          if (parameters.length) appendAttribute(html, "data-widget-parameters", JSON.stringify(parameters));
          html.push('>', escapeHtml(name), description ? ' · ' + escapeHtml(description) : '', '</button>');
        }
        html.push('</div>');
      } else {
        const image = context.options.simulatedWidgetSvg?.(customWidget!);
        if (image?.length) {
          // Keep the file in image context. Never embed markup or load a project URL.
          let binary = "";
          for (let offset=0;offset<image.length;offset+=8192)
            binary += String.fromCharCode(...image.subarray(offset,offset+8192));
          html.push('<img style="display:block;width:100%;height:100%;object-fit:contain;pointer-events:none"');
          appendAttribute(html, "alt", container.name);
          html.push(' src="data:image/svg+xml;base64,', btoa(binary), '">');
        } else html.push(`<span aria-hidden="true">${escapeHtml(container.name ?? "")}</span>`);
      }
    }
    else if (isEmptyCustomWidget)
      html.push(`<div class="hmi-hosted-window-content" style="flex: 1 1 auto; display: grid; place-items: center; min-height: 0; overflow: hidden;">${escapeHtml(getHostedWindowTitle(customWidget!))}</div>`);
    if (container instanceof HmiLayoutContainerBase && container.childCoordinateSpace === HmiChildCoordinateSpace.ScreenAbsolute) {
      const childContext = context.withPositionOffset(-(container.childOriginX ?? getStaticValueOrDefault(container.x, 0)), -(container.childOriginY ?? getStaticValueOrDefault(container.y, 0)));
      for (let childIndex = 0; childIndex < items.length; childIndex++) {
        await this.appendItemAsync(
          html,
          items[childIndex],
          project,
          childContext,
          screenStack,
          `${key}/item:${childIndex}`,
          includeInspectionAttributes,
          signal,
        );
      }
    } else {
      for (let childIndex = 0; childIndex < items.length; childIndex++) {
        await this.appendItemAsync(
          html,
          items[childIndex],
          project,
          context,
          screenStack,
          `${key}/item:${childIndex}`,
          includeInspectionAttributes,
          signal,
        );
      }
    }
    html.push("</div>");
  }

  private async appendOcxControlAsync(
    html: string[],
    ocxControl: HmiOcxControl,
    project: IHmiProject | undefined,
    context: HmiHtmlConvertContext,
    screenStack: Set<HmiScreenBase>,
    key: string,
    includeInspectionAttributes: boolean,
    signal?: AbortSignal,
  ): Promise<void> {
    if (ocxControl.comboBox) {
      const state = getStaticValue(ocxControl.comboBox);
      html.push('<select data-hmi-forms-combo="true"');
      appendCommonAttributes(html, ocxControl, context, true, "box-sizing:border-box;padding:0 2px;");
      if (!context.references.runtimeModels || !isPreviewEnabled(ocxControl, context)) appendAttribute(html, "disabled", "disabled");
      html.push(">");
      if (state) {
        if (state.entries.length && (state.index < 0 || state.index >= state.entries.length))
          html.push('<option value="-1" disabled="disabled" hidden="hidden" selected="selected"></option>');
        for (const [index, caption] of state.entries.entries()) {
          html.push("<option");
          appendAttribute(html, "value", String(index));
          if (state.index === index) appendAttribute(html, "selected", "selected");
          html.push(">", escapeHtml(caption), "</option>");
        }
      }
      html.push("</select>");
      return;
    }
    if (ocxControl.pickerMode && ocxControl.pickerValue) {
      html.push("<input");
      appendCommonAttributes(html, ocxControl, context, true, "box-sizing:border-box;padding:0 2px;");
      appendAttribute(html, "type", ocxControl.pickerMode);
      const value = getStaticValue(ocxControl.pickerValue);
      if (value) appendAttribute(html, "value", ocxControl.pickerMode === "date" ? value.slice(0,10) : value.slice(11));
      if (ocxControl.pickerMode === "time") appendAttribute(html, "step", "1");
      else {
        appendAttribute(html, "min", "1601-01-01");
        appendAttribute(html, "max", "9999-12-31");
      }
      if (!context.references.runtimeModels || !isPreviewEnabled(ocxControl, context)) appendAttribute(html, "disabled", "disabled");
      html.push(">");
      return;
    }
    if (appendPerformanceView(html, ocxControl, context)) return;
    if (ocxControl.officeChart || ocxControl.officeSheet) {
      html.push("<div");
      appendCommonAttributes(html, ocxControl, context, true, ocxControl.officeChart ? "overflow:hidden;" : "overflow:auto;background:white;");
      html.push(">");
      if (ocxControl.officeChart) {
        const width = resolveStaticValue(ocxControl.width, context, tryConvertFaceplateInt32Value) ?? 320;
        const height = resolveStaticValue(ocxControl.height, context, tryConvertFaceplateInt32Value) ?? 240;
        html.push(officeChartSvg(ocxControl.officeChart, width, height, escapeHtml));
      } else html.push(officeSheetHtml(ocxControl.officeSheet!, escapeHtml));
      html.push("</div>");
      return;
    }
    if (ocxControl.plcCodeViewer) {
      html.push("<div");
      appendCommonAttributes(html, ocxControl, context, true,
        "display:flex;flex-direction:column;overflow:auto;background:#fff;color:#152735;");
      html.push('><strong style="padding:8px;background:#d9e3eb">PLC Code Viewer</strong>',
        '<div role="status" style="padding:12px;white-space:pre-wrap">',
        escapeHtml(ocxControl.plcCodeMessage ?? ""), "</div>");
      const signals = ocxControl.plcCodeSignals;
      if (signals?.length) {
        const labels = context.options.cultureLcid === 1031 ? ["Operand", "Bei Auslösung", "Aktuell"]
          : context.options.cultureLcid === 2052 ? ["操作数", "触发时", "当前"] : ["Operand", "At trigger", "Live"];
        const captured = signals.some(signal => signal.trigger !== undefined);
        html.push('<table style="margin:0 12px;border-collapse:collapse;font:15px Arial,sans-serif;color:#142a39">',
          '<thead style="background:#edf3f7"><tr><th style="padding:6px;text-align:left">', labels[0], '</th>',
          captured ? '<th>' + labels[1] + '</th>' : '', '<th>', labels[2], '</th></tr></thead><tbody>');
        const cell = (value?: boolean) => value === undefined ? '<td style="text-align:center">—</td>'
          : '<td style="text-align:center;font-weight:bold;color:' + (value ? '#057440;background:#e5f6ec">1' : '#aa361e;background:#fff0ea">0') + '</td>';
        for (const signal of signals) {
          html.push('<tr style="border-bottom:1px solid #dfe8ef"><td style="padding:5px 6px">',
            escapeHtml(signal.name), '</td>', captured ? cell(signal.trigger) : '', cell(signal.live), '</tr>');
        }
        html.push('</tbody></table>');
      }
      if (ocxControl.plcCodeDiagram?.startsWith("data:image/svg+xml,")) {
        html.push('<img alt="PLC network" style="display:block;width:100%;height:auto;flex-shrink:0" src="',
          escapeHtml(ocxControl.plcCodeDiagram), '">');
      }
      html.push("</div>");
      return;
    }
    if (appendDiagnostics(html, ocxControl, context)) return;
    html.push("<div");
    appendCommonAttributes(
      html,
      ocxControl,
      context,
      true,
      "display: flex; flex-direction: column; overflow: hidden;",
    );
    appendAttribute(html, "data-ocx-guid", ocxControl.ocxGuid);
    appendAttribute(html, "data-ocx-name", ocxControl.ocxName);
    appendAttribute(html, "data-ocx-program-id", ocxControl.ocxProgramId);
    appendAttribute(html, "data-ocx-file-name", ocxControl.ocxFileName);
    appendAttribute(html, "data-ocx-file-version", ocxControl.ocxFileVersion);
    appendAttribute(html, "data-ocx-type-library", ocxControl.ocxTypeLibrary);
    appendAttribute(html, "data-ocx-type-library-version", ocxControl.ocxTypeLibraryVersion);
    appendAttribute(html, "data-state-format", ocxControl.ocxStateFormat);
    appendAttribute(html, "data-state-length", ocxControl.ocxState?.length.toString());
    html.push(
      "><div style=\"flex: 0 0 auto; padding: 2px 4px; border-bottom: 1px solid currentColor;\">ActiveX control</div>",
      "<div style=\"flex: 1 1 auto; display: grid; place-items: center; overflow: hidden;\">",
      escapeHtml(ocxControl.ocxName ?? ocxControl.ocxProgramId ?? ocxControl.ocxFileName ?? "State preserved"),
      "</div>",
    );
    for (let childIndex = 0; childIndex < ocxControl.items.length; childIndex++) {
      await this.appendItemAsync(
        html,
        ocxControl.items[childIndex],
        project,
        context,
        screenStack,
        `${key}/item:${childIndex}`,
        includeInspectionAttributes,
        signal,
      );
    }
    html.push("</div>");
  }

  private async appendDotNetControlAsync(
    html: string[],
    dotNetControl: HmiDotNetControlContainer,
    project: IHmiProject | undefined,
    context: HmiHtmlConvertContext,
    screenStack: Set<HmiScreenBase>,
    key: string,
    includeInspectionAttributes: boolean,
    signal?: AbortSignal,
  ): Promise<void> {
    html.push("<div");
    appendCommonAttributes(
      html,
      dotNetControl,
      context,
      true,
      "display: flex; flex-direction: column; overflow: hidden;",
    );
    appendAttribute(html, "data-host-technology", dotNetControl.hostTechnology);
    appendAttribute(html, "data-state-length", dotNetControl.stateLength?.toString());
    const technology = dotNetControl.hostTechnology?.trim() ? dotNetControl.hostTechnology : ".NET";
    html.push(
      `><div style="flex: 0 0 auto; padding: 2px 4px; border-bottom: 1px solid currentColor;">${escapeHtml(technology)} control</div>`,
      "<div style=\"flex: 1 1 auto; display: grid; place-items: center; overflow: hidden;\">Metadata preserved</div>",
    );
    for (let childIndex = 0; childIndex < dotNetControl.items.length; childIndex++) {
      await this.appendItemAsync(
        html,
        dotNetControl.items[childIndex],
        project,
        context,
        screenStack,
        `${key}/item:${childIndex}`,
        includeInspectionAttributes,
        signal,
      );
    }
    html.push("</div>");
  }

  private async appendScreenWindowAsync(
    html: string[],
    screenWindow: HmiScreenWindow,
    project: IHmiProject | undefined,
    context: HmiHtmlConvertContext,
    screenStack: Set<HmiScreenBase>,
    key: string,
    includeInspectionAttributes: boolean,
    signal?: AbortSignal,
  ): Promise<void> {
    const screenId = getStaticValue(screenWindow.screenId);
    const screenName = getStaticValue(screenWindow.screenName);
    const fallbackName = screenWindow.allowScreenNameFallback === false ? undefined : screenName;
    const runtime = await context.options.screenWindowRuntime?.(screenWindow, signal);
    const resolved = runtime?.screen ?? (context.options.screenWindowResolver
      ? await context.options.screenWindowResolver(screenWindow, signal)
      : await resolveScreenWindowTarget(project, screenStack, screenId, fallbackName, signal));
    if (resolved === undefined && screenWindow.hideWhenScreenUnconfigured && !screenId?.trim() && !screenName?.trim()) {
      return;
    }
    html.push("<div");
    appendStaticAttribute(html, "data-fit-screen-to-window", screenWindow.fitScreenToWindow);
    appendStaticAttribute(html, "data-fit-window-to-screen", screenWindow.fitWindowToScreen);
    appendStaticAttribute(html, "data-show-scrollbars", screenWindow.showScrollBars);
    appendNumber("data-zoom-percent", screenWindow.zoomPercent);
    appendStaticAttribute(html, "data-interactive-zooming", screenWindow.interactiveZooming);
    appendNumber("data-picture-offset-x", screenWindow.offsetLeft);
    appendNumber("data-picture-offset-y", screenWindow.offsetTop);
    appendNumber("data-scroll-position-x", screenWindow.scrollPositionLeft);
    appendNumber("data-scroll-position-y", screenWindow.scrollPositionTop);
    appendCommonAttributes(html, screenWindow, context, true, createScreenWindowStyle(screenWindow, resolved, context));
    html.push(">");
    if (resolved === undefined) {
      if (screenName || screenId) {
        html.push("<div");
        appendAttribute(html, "class", context.options.missingScreenPlaceholderCssClass);
        html.push(">");
        html.push(escapeHtml(screenName ?? screenId ?? ""));
        html.push("</div>");
      }
    } else if (!runtime && isScreenInStack(resolved, screenStack, project)) {
      html.push("<div");
      appendAttribute(html, "class", context.options.missingScreenPlaceholderCssClass);
      html.push(">Recursive screen reference</div>");
    } else {
      const childContext = runtime ? new HmiHtmlConvertContext(runtime.options,
        new HmiEffectivePropertyResolver(resolveDefaultProfile(runtime.project)), 0, 0, undefined, undefined,
        new HmiHtmlReferenceResolver(runtime.project, runtime.options, runtime.modelsByKey))
        : context.withTagPrefix(resolveTagSnapshotValue(screenWindow.screenTagPrefix, context,
        value => typeof value === "string" ? value : undefined));
      const contentStyle = createScreenWindowContentStyle(screenWindow, resolved, context);
      if (contentStyle !== undefined) {
        html.push('<div class="hmi-screen-window-content"');
        appendAttribute(html, "style", contentStyle);
        html.push("><div");
        appendAttribute(html, "style", createScreenWindowTransformStyle(screenWindow, resolved, context));
        html.push(">");
      }
      html.push(await this.convertCoreAsync(
          resolved,
          runtime?.project ?? project,
          childContext,
          false,
          runtime ? new Set<HmiScreenBase>() : screenStack,
          `${key}/subscreen`,
          includeInspectionAttributes,
          signal,
          getScreenWindowZoomPercent(screenWindow, context),
        ));
      if (contentStyle !== undefined) {
        html.push("</div></div>");
      }
    }
    html.push("</div>");
    appendScreenWindowScrollInitializer(html, screenWindow, context);

    function appendNumber(attribute: string, property: HmiProperty<number> | undefined): void {
      if (property !== undefined) appendAttribute(html, attribute, toCss(resolveFiniteTagSnapshotNumber(property, context)));
    }
  }
}

function hasHostedWindowSettings(container: HmiCustomWidgetContainer): boolean {
  return container.resizable !== undefined || container.movable !== undefined ||
    container.showWindowBorder !== undefined || container.showCaption !== undefined ||
    container.showMaximizeButton !== undefined || container.showCloseButton !== undefined ||
    container.alwaysOnTop !== undefined || container.hostedApplication !== undefined ||
    container.hostedTemplate !== undefined;
}

function createHostedWindowStyle(container: HmiCustomWidgetContainer): string {
  let style = "display: flex; flex-direction: column; overflow: hidden;";
  style += getStaticValueOrDefault(container.showWindowBorder, false)
    ? "border: 1px solid #6b7280;"
    : "border: none;";
  if (getStaticValueOrDefault(container.resizable, false)) style += "resize: both;";
  if (getStaticValueOrDefault(container.alwaysOnTop, false)) style += "z-index: 2147483647;";
  return style;
}

function getHostedWindowTitle(container: HmiCustomWidgetContainer): string {
  const template = getStaticValue(container.hostedTemplate);
  if (template?.trim()) return template;
  const application = getStaticValue(container.hostedApplication);
  return application?.trim() ? application : container.name ?? "";
}

function appendHostedWindowCaption(html: string[], container: HmiCustomWidgetContainer): void {
  html.push('<div class="hmi-hosted-window-caption" style="flex: 0 0 auto; display: flex; align-items: center; min-height: 22px; padding: 2px 4px; background: #d7dce3; color: #111827;');
  if (getStaticValueOrDefault(container.movable, false)) html.push("cursor: move;");
  html.push(`"><span style="flex: 1 1 auto; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${escapeHtml(getHostedWindowTitle(container))}</span>`);
  if (getStaticValueOrDefault(container.showMaximizeButton, false))
    html.push('<button type="button" aria-label="Maximize" disabled style="flex: 0 0 auto;">□</button>');
  if (getStaticValueOrDefault(container.showCloseButton, false))
    html.push('<button type="button" aria-label="Close" disabled style="flex: 0 0 auto;">×</button>');
  html.push("</div>");
}

function createScreenWindowStyle(screenWindow: HmiScreenWindow, resolved: HmiScreenBase | undefined, context: HmiHtmlConvertContext): string {
  const fitScreen = getStaticValueOrDefault(screenWindow.fitScreenToWindow, false);
  const fitWindow = getStaticValueOrDefault(screenWindow.fitWindowToScreen, false);
  const showScrollBars = getStaticValueOrDefault(screenWindow.showScrollBars, false);
  const zoom = getScreenWindowZoom(screenWindow, context);
  let style = "isolation: isolate;";
  if (fitWindow && !fitScreen && resolved !== undefined) {
    const contentWidth = getScreenWindowContentExtent(getStaticValueOrDefault(resolved.width, 0), screenWindow.offsetLeft, context);
    const contentHeight = getScreenWindowContentExtent(getStaticValueOrDefault(resolved.height, 0), screenWindow.offsetTop, context);
    style += `width: ${toCss(contentWidth * zoom)}px;`;
    style += `height: ${toCss(contentHeight * zoom)}px;`;
  }
  style += showScrollBars && !fitScreen && !fitWindow ? "overflow: auto;" : "overflow: hidden;";
  if (screenWindow.interactiveZooming !== undefined) style += getStaticValue(screenWindow.interactiveZooming) ? "touch-action: pan-x pan-y pinch-zoom;" : "touch-action: pan-x pan-y;";
  return style;
}

function createScreenWindowContentStyle(
  screenWindow: HmiScreenWindow,
  resolved: HmiScreenBase,
  context: HmiHtmlConvertContext,
): string | undefined {
  const fitScreen = getStaticValueOrDefault(screenWindow.fitScreenToWindow, false);
  const zoom = getScreenWindowZoom(screenWindow, context);
  const sourceWidth = getStaticValueOrDefault(resolved.width, 0);
  const sourceHeight = getStaticValueOrDefault(resolved.height, 0);
  const screenWidth = getScreenWindowContentExtent(sourceWidth, screenWindow.offsetLeft, context);
  const screenHeight = getScreenWindowContentExtent(sourceHeight, screenWindow.offsetTop, context);
  const windowWidth = getStaticValueOrDefault(screenWindow.width, 0);
  const windowHeight = getStaticValueOrDefault(screenWindow.height, 0);
  let scaleX: number;
  let scaleY: number;
  if (fitScreen && screenWidth > 0 && screenHeight > 0) {
    scaleX = windowWidth / screenWidth;
    scaleY = windowHeight / screenHeight;
  } else if (Math.abs(zoom - 1) > 0.000001 || screenWidth < sourceWidth || screenHeight < sourceHeight) {
    scaleX = zoom;
    scaleY = zoom;
  } else {
    return undefined;
  }
  return `position: relative; width: ${toCss(screenWidth * scaleX)}px; height: ${toCss(screenHeight * scaleY)}px; overflow: hidden;`;
}

function createScreenWindowTransformStyle(screenWindow: HmiScreenWindow, resolved: HmiScreenBase, context: HmiHtmlConvertContext): string {
  const fitScreen = getStaticValueOrDefault(screenWindow.fitScreenToWindow, false);
  const resolvedWidth = getStaticValueOrDefault(resolved.width, 0);
  const resolvedHeight = getStaticValueOrDefault(resolved.height, 0);
  const screenWidth = getScreenWindowContentExtent(resolvedWidth, screenWindow.offsetLeft, context);
  const screenHeight = getScreenWindowContentExtent(resolvedHeight, screenWindow.offsetTop, context);
  const zoom = getScreenWindowZoom(screenWindow, context);
  const scaleX = fitScreen && screenWidth > 0
    ? getStaticValueOrDefault(screenWindow.width, 0) / screenWidth
    : zoom;
  const scaleY = fitScreen && screenHeight > 0
    ? getStaticValueOrDefault(screenWindow.height, 0) / screenHeight
    : zoom;
  const offsetX = clampScreenWindowOffset(resolveFiniteTagSnapshotNumber(screenWindow.offsetLeft, context), resolvedWidth);
  const offsetY = clampScreenWindowOffset(resolveFiniteTagSnapshotNumber(screenWindow.offsetTop, context), resolvedHeight);
  return `position: absolute; left: ${toCss(-offsetX * scaleX)}px; top: ${toCss(-offsetY * scaleY)}px; transform-origin: top left; transform: scale(${toCss(scaleX)}, ${toCss(scaleY)});`;
}

function getScreenWindowZoom(screenWindow: HmiScreenWindow, context: HmiHtmlConvertContext): number {
  return getScreenWindowZoomPercent(screenWindow, context) / 100;
}

function getScreenWindowZoomPercent(screenWindow: HmiScreenWindow, context: HmiHtmlConvertContext): number {
  const zoomPercent = resolveFiniteTagSnapshotNumber(screenWindow.zoomPercent, context);
  return zoomPercent > 0 ? zoomPercent : 100;
}

function getScreenWindowContentExtent(screenExtent: number, offset: HmiProperty<number> | undefined, context: HmiHtmlConvertContext): number {
  return Math.max(0, screenExtent - clampScreenWindowOffset(resolveFiniteTagSnapshotNumber(offset, context), screenExtent));
}

function resolveFiniteTagSnapshotNumber(property: HmiProperty<number> | undefined, context: HmiHtmlConvertContext): number {
  const value = resolveTagSnapshotValue(property, context, tryConvertFaceplateDoubleValue) ?? 0;
  return Number.isFinite(value) ? value : resolveStaticValue(property, context, tryConvertFaceplateDoubleValue) ?? 0;
}

function clampScreenWindowOffset(offset: number, screenExtent: number): number {
  return Math.min(Math.max(offset, 0), screenExtent);
}

function appendScreenWindowScrollInitializer(html: string[], screenWindow: HmiScreenWindow, context: HmiHtmlConvertContext): void {
  if (!getStaticValueOrDefault(screenWindow.showScrollBars, false)
      || getStaticValueOrDefault(screenWindow.fitScreenToWindow, false)
      || getStaticValueOrDefault(screenWindow.fitWindowToScreen, false)) {
    return;
  }
  const scrollLeft = Math.max(0, resolveFiniteTagSnapshotNumber(screenWindow.scrollPositionLeft, context));
  const scrollTop = Math.max(0, resolveFiniteTagSnapshotNumber(screenWindow.scrollPositionTop, context));
  if (scrollLeft === 0 && scrollTop === 0) return;
  html.push(`<script>(e=>{e.scrollLeft=${toCss(scrollLeft)};e.scrollTop=${toCss(scrollTop)};})(document.currentScript.previousElementSibling)</script>`);
}

async function resolveTemplateAsync(
  screen: HmiScreenBase,
  project: IHmiProject | undefined,
  screenStack: Set<HmiScreenBase>,
  signal?: AbortSignal,
  options?: HmiHtmlConvertOptions,
): Promise<HmiScreenBase | undefined> {
  if (project === undefined && !options?.templateResolver) {
    return undefined;
  }

  const templateId = getStaticValue(screen.templateId);
  const templateName = getStaticValue(screen.templateName);
  let template: HmiScreenBase | undefined;

  if (options?.templateResolver) {
    template = await options.templateResolver(screen, signal);
  } else if (templateId?.trim()) {
    template = await project!.getScreen(templateId, signal);
  }

  if (!options?.templateResolver && template === undefined && templateName?.trim()) {
    template = await project!.getScreen(templateName, signal);
  }

  if (template === undefined || isScreenInStack(template, screenStack, project)) {
    return undefined;
  }

  return template;
}


function appendLine(html: string[], line: HmiLine, context: HmiHtmlConvertContext): void {
  const width = getStaticValueOrDefault(line.width, 0);
  const height = getStaticValueOrDefault(line.height, 0);
  const svgKey = context.allocateSvgDefinitionKey(line);
  appendSvgOpen(html, line, getSvgWidth(line), getSvgHeight(line), context);
  html.push("<line");
  appendSvgAttribute(html, "x1", toSvgLineX(line, getStaticValueOrDefault(line.x1, 0)));
  appendSvgAttribute(html, "y1", toSvgLineY(line, getStaticValueOrDefault(line.y1, 0)));
  appendSvgAttribute(html, "x2", toSvgLineX(line, getStaticValueOrDefault(line.x2, width)));
  appendSvgAttribute(html, "y2", toSvgLineY(line, getStaticValueOrDefault(line.y2, height)));
  appendStrokeAttributes(html, line, undefined, svgKey, context);
  html.push("></line>");
  appendSvgMarkerDefinitions(html, line, svgKey, context);
  html.push("</svg>");
}

function appendPointShape(html: string[], shape: HmiPointBasedShapeBase, elementName: string, fill: boolean, context: HmiHtmlConvertContext): void {
  const svgKey = context.allocateSvgDefinitionKey(shape);
  appendSvgOpen(html, shape, getSvgWidth(shape), getSvgHeight(shape), context);
  html.push(`<${elementName}`);
  appendAttribute(html, "points", shape.points.map((point) => toSvgPoint(shape, point)).join(" "));
  if (shape.lineJoin !== undefined)
    appendAttribute(html, "stroke-linejoin", ["round", "bevel", "miter"][shape.lineJoin]);
  const limit = shape.strokeMiterLimit;
  if (shape.lineJoin === HmiLineJoin.Miter && limit !== undefined && Number.isFinite(limit) && limit >= 1)
    appendSvgAttribute(html, "stroke-miterlimit", limit);
  appendStrokeAttributes(html, shape, fill ? getFillColor(shape, context) : undefined, svgKey, context);
  html.push(`></${elementName}>`);
  appendSvgFillDefinition(html, shape, fill ? getFillColor(shape, context) : undefined, svgKey, context);
  appendSvgMarkerDefinitions(html, shape, svgKey, context);
  html.push("</svg>");
}

function appendCircle(html: string[], circle: HmiCircle, context: HmiHtmlConvertContext): void {
  const width = getSvgWidth(circle);
  const height = getSvgHeight(circle);
  const svgKey = context.allocateSvgDefinitionKey(circle);
  appendSvgOpen(html, circle, width, height, context);
  const inside = appendInsideStrokeClip(html, circle, svgKey,
    `<circle cx="${toCss(getStaticValueOrDefault(circle.centerX, width / 2))}" cy="${toCss(getStaticValueOrDefault(circle.centerY, height / 2))}" r="${toCss(getStaticValueOrDefault(circle.radius, Math.min(width, height) / 2))}"></circle>`, context);
  html.push("<circle");
  appendSvgAttribute(html, "cx", getStaticValueOrDefault(circle.centerX, width / 2));
  appendSvgAttribute(html, "cy", getStaticValueOrDefault(circle.centerY, height / 2));
  appendSvgAttribute(html, "r", getStaticValueOrDefault(circle.radius, Math.min(width, height) / 2));
  appendStrokeAttributes(html, circle, getFillColor(circle, context), svgKey, context, inside);
  html.push("></circle>");
  appendSvgFillDefinition(html, circle, getFillColor(circle, context), svgKey, context);
  appendSvgMarkerDefinitions(html, circle, svgKey, context);
  html.push("</svg>");
}

function appendEllipse(html: string[], ellipse: HmiEllipse, context: HmiHtmlConvertContext): void {
  const width = getSvgWidth(ellipse);
  const height = getSvgHeight(ellipse);
  const svgKey = context.allocateSvgDefinitionKey(ellipse);
  appendSvgOpen(html, ellipse, width, height, context);
  const inside = appendInsideStrokeClip(html, ellipse, svgKey,
    `<ellipse cx="${toCss(getStaticValueOrDefault(ellipse.centerX, width / 2))}" cy="${toCss(getStaticValueOrDefault(ellipse.centerY, height / 2))}" rx="${toCss(getStaticValueOrDefault(ellipse.radiusX, width / 2))}" ry="${toCss(getStaticValueOrDefault(ellipse.radiusY, height / 2))}"></ellipse>`, context);
  html.push("<ellipse");
  appendSvgAttribute(html, "cx", getStaticValueOrDefault(ellipse.centerX, width / 2));
  appendSvgAttribute(html, "cy", getStaticValueOrDefault(ellipse.centerY, height / 2));
  appendSvgAttribute(html, "rx", getStaticValueOrDefault(ellipse.radiusX, width / 2));
  appendSvgAttribute(html, "ry", getStaticValueOrDefault(ellipse.radiusY, height / 2));
  appendStrokeAttributes(html, ellipse, getFillColor(ellipse, context), svgKey, context, inside);
  html.push("></ellipse>");
  appendSvgFillDefinition(html, ellipse, getFillColor(ellipse, context), svgKey, context);
  appendSvgMarkerDefinitions(html, ellipse, svgKey, context);
  html.push("</svg>");
}

function appendCircularArc(html: string[], arc: HmiCircularArc, context: HmiHtmlConvertContext): void {
  const width = getSvgWidth(arc);
  const height = getSvgHeight(arc);
  appendArcPath(
    html,
    arc,
    getStaticValueOrDefault(arc.centerX, width / 2),
    getStaticValueOrDefault(arc.centerY, height / 2),
    getStaticValueOrDefault(arc.radius, Math.min(width, height) / 2),
    getStaticValueOrDefault(arc.radius, Math.min(width, height) / 2),
    getStaticValueOrDefault(arc.startAngle, 0),
    getStaticValueOrDefault(arc.sweepAngle, 0),
    false,
    context,
  );
}

function appendEllipticalArc(html: string[], arc: HmiEllipticalArc, context: HmiHtmlConvertContext): void {
  const width = getSvgWidth(arc);
  const height = getSvgHeight(arc);
  appendArcPath(
    html,
    arc,
    getStaticValueOrDefault(arc.centerX, width / 2),
    getStaticValueOrDefault(arc.centerY, height / 2),
    getStaticValueOrDefault(arc.radiusX, width / 2),
    getStaticValueOrDefault(arc.radiusY, height / 2),
    getStaticValueOrDefault(arc.startAngle, 0),
    getStaticValueOrDefault(arc.sweepAngle, 0),
    false,
    context,
  );
}

function appendCircularSegment(html: string[], segment: HmiCircleSegment, context: HmiHtmlConvertContext): void {
  const width = getSvgWidth(segment);
  const height = getSvgHeight(segment);
  appendArcPath(
    html,
    segment,
    getStaticValueOrDefault(segment.centerX, width / 2),
    getStaticValueOrDefault(segment.centerY, height / 2),
    getStaticValueOrDefault(segment.radius, Math.min(width, height) / 2),
    getStaticValueOrDefault(segment.radius, Math.min(width, height) / 2),
    getStaticValueOrDefault(segment.startAngle, 0),
    getStaticValueOrDefault(segment.sweepAngle, 0),
    true,
    context,
  );
}

function appendEllipticalSegment(html: string[], segment: HmiEllipseSegment, context: HmiHtmlConvertContext): void {
  const width = getSvgWidth(segment);
  const height = getSvgHeight(segment);
  appendArcPath(
    html,
    segment,
    getStaticValueOrDefault(segment.centerX, width / 2),
    getStaticValueOrDefault(segment.centerY, height / 2),
    getStaticValueOrDefault(segment.radiusX, width / 2),
    getStaticValueOrDefault(segment.radiusY, height / 2),
    getStaticValueOrDefault(segment.startAngle, 0),
    getStaticValueOrDefault(segment.sweepAngle, 0),
    true,
    context,
  );
}

function appendArcPath(
  html: string[],
  item: ArcShape,
  centerX: number,
  centerY: number,
  radiusX: number,
  radiusY: number,
  startAngle: number,
  sweepAngle: number,
  segment: boolean,
  context: HmiHtmlConvertContext,
): void {
  const svgKey = context.allocateSvgDefinitionKey(item);
  appendSvgOpen(html, item, getSvgWidth(item), getSvgHeight(item), context);
  const path = createArcPath(centerX, centerY, radiusX, radiusY, startAngle, sweepAngle, segment);
  const inside = appendInsideStrokeClip(html, item, svgKey, segment
    ? `<path d="${path}"></path>`
    : `<ellipse cx="${toCss(centerX)}" cy="${toCss(centerY)}" rx="${toCss(radiusX)}" ry="${toCss(radiusY)}"></ellipse>`, context);
  html.push("<path");
  appendAttribute(html, "d", path);
  appendStrokeAttributes(html, item, segment ? getFillColor(item, context) : undefined, svgKey, context, inside);
  html.push("></path>");
  appendSvgFillDefinition(html, item, segment ? getFillColor(item, context) : undefined, svgKey, context);
  appendSvgMarkerDefinitions(html, item, svgKey, context);
  html.push("</svg>");
}

function createArcPath(
  centerX: number,
  centerY: number,
  radiusX: number,
  radiusY: number,
  startAngle: number,
  sweepAngle: number,
  segment: boolean,
): string {
  if (Math.abs(sweepAngle) === 360) {
    const first = getEllipsePoint(centerX, centerY, radiusX, radiusY, startAngle);
    const opposite = getEllipsePoint(centerX, centerY, radiusX, radiusY, startAngle + sweepAngle / 2);
    const direction = sweepAngle > 0 ? 1 : 0;
    return `M ${toCss(first.x)} ${toCss(first.y)} A ${toCss(radiusX)} ${toCss(radiusY)} 0 0 ${direction} ${toCss(opposite.x)} ${toCss(opposite.y)} A ${toCss(radiusX)} ${toCss(radiusY)} 0 0 ${direction} ${toCss(first.x)} ${toCss(first.y)} Z`;
  }
  const endAngle = startAngle + sweepAngle;
  const start = getEllipsePoint(centerX, centerY, radiusX, radiusY, startAngle);
  const end = getEllipsePoint(centerX, centerY, radiusX, radiusY, endAngle);
  const largeArc = Math.abs(sweepAngle) > 180 ? 1 : 0;
  const sweep = sweepAngle >= 0 ? 1 : 0;
  const prefix = segment
    ? `M ${toCss(centerX)} ${toCss(centerY)} L ${toCss(start.x)} ${toCss(start.y)} `
    : `M ${toCss(start.x)} ${toCss(start.y)} `;
  return `${prefix}A ${toCss(radiusX)} ${toCss(radiusY)} 0 ${largeArc} ${sweep} ${toCss(end.x)} ${toCss(end.y)}${segment ? " Z" : ""}`;
}

function getEllipsePoint(centerX: number, centerY: number, radiusX: number, radiusY: number, angle: number): HmiPoint {
  const radians = (angle * Math.PI) / 180;
  return { x: centerX + Math.cos(radians) * radiusX, y: centerY + Math.sin(radians) * radiusY };
}

function appendSvgOpen(html: string[], item: HmiScreenItemBase, width: number, height: number, context: HmiHtmlConvertContext): void {
  html.push("<svg");
  appendCommonAttributes(html, item, context, false);
  appendAttribute(html, "viewBox", `0 0 ${toCss(Math.max(width, 1))} ${toCss(Math.max(height, 1))}`);
  appendAttribute(html, "xmlns", "http://www.w3.org/2000/svg");
  appendAttribute(html, "overflow", "visible");
  html.push(">");
  const tooltip = tooltipText(getStaticValue(item.toolTipText), context.options.cultureLcid);
  if (tooltip) html.push("<title>", escapeHtml(tooltip), "</title>");
}

function appendInsideStrokeClip(html: string[], item: HmiShapeBase, svgKey: string, geometry: string, context: HmiHtmlConvertContext): boolean {
  if (!(item instanceof HmiCentricShapeBase) || !getStaticValueOrDefault(item.drawStrokeInsideFrame, false) || getStrokeWidth(item, context) <= 1)
    return false;
  html.push("<defs><clipPath");
  appendAttribute(html, "id", getFillGradientId(svgKey) + "-inside-stroke");
  appendAttribute(html, "clipPathUnits", "userSpaceOnUse");
  html.push(">", geometry, "</clipPath></defs>");
  return true;
}

function appendStrokeAttributes(html: string[], item: HmiShapeBase, fillColor: HmiColor | undefined, svgKey: string, context: HmiHtmlConvertContext, inside = false): void {
  const lineStyle = getLineStyle(item, context);
  const fillPattern = getFillPattern(item, context);
  const colorGradient = getColorGradient(item);
  const usesSolidFill = fillColor !== undefined && fillPattern !== HmiFillPattern.Transparent &&
    tryGetFillPercentage(item, context) === undefined && colorGradient === undefined &&
    (fillPattern === undefined || fillPattern === HmiFillPattern.Solid);
  const fill = fillColor === undefined || fillPattern === HmiFillPattern.Transparent
    ? "none"
    : tryGetFillPercentage(item, context) !== undefined
      ? `url(#${getFillGradientId(svgKey)})`
      : colorGradient !== undefined
        ? `url(#${getColorGradientId(svgKey)})`
      : fillPattern !== undefined && fillPattern !== HmiFillPattern.Solid
        ? `url(#${getFillPatternId(svgKey)})`
        : colorToCss(fillColor);
  appendAttribute(html, "fill", fill);
  const svgStyle: string[] = [];
  const svgAnimations: string[] = [];
  const fillColorProperty = usesSolidFill ? getFillColorProperty(item, context) : undefined;
  const fillBlink = resolveColorFlash(fillColorProperty, context);
  if (fillBlink) {
    svgStyle.push(`--hmi-background-color-off: ${colorToCss(fillBlink.primary)};`);
    svgStyle.push(`--hmi-background-color-on: ${colorToCss(fillBlink.alternate)};`);
    svgAnimations.push(`hmi-background-color-flash ${fillBlink.duration}s steps(1, end) infinite`);
  }
  const strokeColor = getStrokeColorProperty(item, context);
  appendAttribute(html, "stroke", lineStyle === HmiLineStyle.None
    ? "none"
    : colorToCss(getStrokeColor(item, context)));
  const strokeBlink = resolveColorFlash(strokeColor, context);
  if (lineStyle !== HmiLineStyle.None && strokeBlink) {
    svgStyle.push(`--hmi-border-color-off: ${colorToCss(strokeBlink.primary)};`);
    svgStyle.push(`--hmi-border-color-on: ${colorToCss(strokeBlink.alternate)};`);
    svgAnimations.push(`hmi-border-color-flash ${strokeBlink.duration}s steps(1, end) infinite`);
  }
  if (svgAnimations.length > 0)
    svgStyle.push(`animation: ${svgAnimations.join(", ")};`);
  if (svgStyle.length > 0)
    appendAttribute(html, "style", svgStyle.join(""));
  appendSvgAttribute(html, "stroke-width", getStrokeWidth(item, context) * (inside ? 2 : 1));
  if (inside) appendAttribute(html, "clip-path", `url(#${getFillGradientId(svgKey)}-inside-stroke)`);
  const lineCap = context.effectiveProperties.tryGetStaticValue<HmiLineCap>(item, "LineCap", item.lineCap).value;
  if (lineCap !== undefined) appendAttribute(html, "stroke-linecap", lineCapToCss(lineCap));
  if (getLineMarker(item, "StartMarker", item.startMarker, context) !== HmiLineMarker.None)
    appendAttribute(html, "marker-start", `url(#${getLineMarkerId(svgKey, true)})`);
  if (getLineMarker(item, "EndMarker", item.endMarker, context) !== HmiLineMarker.None)
    appendAttribute(html, "marker-end", `url(#${getLineMarkerId(svgKey, false)})`);

  switch (lineStyle) {
    case HmiLineStyle.Dash:
      appendAttribute(html, "stroke-dasharray", "6 4");
      break;
    case HmiLineStyle.Dot:
      appendAttribute(html, "stroke-dasharray", "1 3");
      if (lineCap === undefined) appendAttribute(html, "stroke-linecap", "round");
      break;
    case HmiLineStyle.DashDot:
      appendAttribute(html, "stroke-dasharray", "6 3 1 3");
      if (lineCap === undefined) appendAttribute(html, "stroke-linecap", "round");
      break;
    case HmiLineStyle.DashDotDot:
      appendAttribute(html, "stroke-dasharray", "6 3 1 3 1 3");
      if (lineCap === undefined) appendAttribute(html, "stroke-linecap", "round");
      break;
  }
}

function lineCapToCss(lineCap: HmiLineCap): string {
  switch (lineCap) {
    case HmiLineCap.Round:
      return "round";
    case HmiLineCap.Square:
      return "square";
    default:
      return "butt";
  }
}

function appendSvgFillDefinition(html: string[], item: HmiShapeBase, fillColor: HmiColor | undefined, svgKey: string, context: HmiHtmlConvertContext): void {
  if (fillColor === undefined || getFillPattern(item, context) === HmiFillPattern.Transparent) return;
  const percentage = tryGetFillPercentage(item, context);
  if (percentage === undefined) {
    const colorGradient = getColorGradient(item);
    if (colorGradient !== undefined) {
      appendSvgColorGradientDefinition(html, svgKey, colorGradient);
      return;
    }
    appendSvgPatternDefinition(html, item, fillColor, svgKey, context);
    return;
  }

  const [x1, y1, x2, y2] = getSvgFillVector(resolveFillAnimationDirection(item.fillAnimation, context));
  html.push("<defs><linearGradient");
  appendAttribute(html, "id", getFillGradientId(svgKey));
  appendAttribute(html, "x1", x1);
  appendAttribute(html, "y1", y1);
  appendAttribute(html, "x2", x2);
  appendAttribute(html, "y2", y2);
  html.push("><stop");
  appendAttribute(html, "offset", `${toCss(percentage)}%`);
  appendAttribute(html, "stop-color", colorToCss(fillColor));
  const blink = resolveColorFlash(getFillColorProperty(item, context), context);
  if (blink) {
    appendAttribute(html, "style",
      `--hmi-background-color-off: ${colorToCss(blink.primary)};--hmi-background-color-on: ${colorToCss(blink.alternate)};` +
      `stop-color: var(--hmi-level-fill-color, ${colorToCss(blink.primary)});animation: hmi-level-fill-color-flash ${blink.duration}s steps(1, end) infinite;`);
  }
  html.push("></stop><stop");
  appendAttribute(html, "offset", `${toCss(percentage)}%`);
  appendAttribute(html, "stop-color", "transparent");
  html.push("></stop></linearGradient></defs>");
}

function appendSvgColorGradientDefinition(html: string[], svgKey: string, gradient: ColorGradient): void {
  const [x1, y1, x2, y2] = getSvgGradientVector(gradient.direction);
  html.push("<defs><linearGradient");
  appendAttribute(html, "id", getColorGradientId(svgKey));
  appendAttribute(html, "x1", x1);
  appendAttribute(html, "y1", y1);
  appendAttribute(html, "x2", x2);
  appendAttribute(html, "y2", y2);
  html.push(">");
  for (const stop of gradient.stops) {
    html.push("<stop");
    appendAttribute(html, "offset", `${toCss(stop.offset)}%`);
    appendAttribute(html, "stop-color", colorToCss(stop.color));
    html.push("></stop>");
  }
  html.push("</linearGradient></defs>");
}

function appendSvgMarkerDefinitions(html: string[], item: HmiShapeBase, svgKey: string, context: HmiHtmlConvertContext): void {
  const start = getLineMarker(item, "StartMarker", item.startMarker, context);
  const end = getLineMarker(item, "EndMarker", item.endMarker, context);
  if (start === HmiLineMarker.None && end === HmiLineMarker.None) return;

  const color = colorToCss(getStrokeColor(item, context));
  html.push("<defs>");
  if (start !== HmiLineMarker.None) appendSvgMarkerDefinition(html, getLineMarkerId(svgKey, true), start, color);
  if (end !== HmiLineMarker.None) appendSvgMarkerDefinition(html, getLineMarkerId(svgKey, false), end, color);
  html.push("</defs>");
}

function appendSvgMarkerDefinition(html: string[], id: string, marker: HmiLineMarker, color: string): void {
  const reversed = marker === HmiLineMarker.FilledArrowReversed;
  html.push("<marker");
  appendAttribute(html, "id", id);
  appendAttribute(html, "viewBox", "-1 -1 12 12");
  appendAttribute(html, "markerWidth", "6");
  appendAttribute(html, "markerHeight", "6");
  appendAttribute(html, "refX", marker === HmiLineMarker.Circle || marker === HmiLineMarker.FilledCircle || marker === HmiLineMarker.Line ? "5" : reversed ? "0" : "10");
  appendAttribute(html, "refY", "5");
  appendAttribute(html, "orient", "auto-start-reverse");
  appendAttribute(html, "markerUnits", "strokeWidth");
  html.push(">");
  switch (marker) {
    case HmiLineMarker.Arrow:
      appendMarkerPath(html, "M0 0L10 5L0 10", "none", color);
      break;
    case HmiLineMarker.FilledArrow:
    case HmiLineMarker.FilledArrowReversed:
      appendMarkerPath(html, reversed ? "M10 0L0 5L10 10Z" : "M0 0L10 5L0 10Z", color, color);
      break;
    case HmiLineMarker.Line:
      appendMarkerPath(html, "M5 0V10", "none", color);
      break;
    case HmiLineMarker.Circle:
    case HmiLineMarker.FilledCircle:
      html.push("<circle cx=\"5\" cy=\"5\" r=\"4\"");
      appendAttribute(html, "fill", marker === HmiLineMarker.FilledCircle ? color : "none");
      appendAttribute(html, "stroke", color);
      html.push("></circle>");
      break;
  }
  html.push("</marker>");
}

function appendMarkerPath(html: string[], data: string, fill: string, stroke: string): void {
  html.push("<path");
  appendAttribute(html, "d", data);
  appendAttribute(html, "fill", fill);
  appendAttribute(html, "stroke", stroke);
  html.push("></path>");
}

function getLineMarker(
  item: HmiShapeBase,
  propertyName: string,
  property: HmiProperty<HmiLineMarker> | undefined,
  context: HmiHtmlConvertContext,
): HmiLineMarker {
  return context.effectiveProperties.tryGetStaticValue<HmiLineMarker>(item, propertyName, property).value
    ?? HmiLineMarker.None;
}

function appendSvgPatternDefinition(html: string[], item: HmiShapeBase, fillColor: HmiColor, svgKey: string, context: HmiHtmlConvertContext): void {
  const pattern = getFillPattern(item, context);
  if (pattern === undefined || pattern === HmiFillPattern.Transparent || pattern === HmiFillPattern.Solid) return;

  const patternColor = colorToCss(getPatternColor(item, context));
  const bitmap = bitmapMarks(item, pattern, patternColor);
  const size = pattern === HmiFillPattern.DottedEvenOddFiner || pattern === HmiFillPattern.DiagonalCrossFiner || pattern === HmiFillPattern.CheckersFiner || pattern === HmiFillPattern.SmallBoxes
    ? 4
    : pattern === HmiFillPattern.LargeBoxes || pattern === HmiFillPattern.Ovals || pattern === HmiFillPattern.Scales || pattern === HmiFillPattern.Waves
      ? 12
      : 8;
  html.push("<defs><pattern");
  appendAttribute(html, "id", getFillPatternId(svgKey));
  if (bitmap !== undefined) {
    appendAttribute(html, "x", toCss(-getStaticValueOrDefault(item.x, 0) - context.positionOffsetX));
    appendAttribute(html, "y", toCss(-getStaticValueOrDefault(item.y, 0) - context.positionOffsetY));
  }
  appendAttribute(html, "patternUnits", "userSpaceOnUse");
  appendAttribute(html, "width", size.toString());
  appendAttribute(html, "height", size.toString());
  html.push("><rect width=\"100%\" height=\"100%\"");
  appendAttribute(html, "fill", colorToCss(fillColor));
  html.push("></rect>");
  if (bitmap !== undefined) html.push(bitmap);
  else appendSvgPatternMarks(html, pattern, size, patternColor);
  html.push("</pattern></defs>");
}

function appendSvgPatternMarks(html: string[], pattern: HmiFillPattern, size: number, color: string): void {
  switch (pattern) {
    case HmiFillPattern.Checkers:
    case HmiFillPattern.CheckersFiner:
      html.push("<path");
      appendAttribute(html, "d", `M0 0H${size / 2}V${size / 2}H0ZM${size / 2} ${size / 2}H${size}V${size}H${size / 2}Z`);
      appendAttribute(html, "fill", color);
      html.push("></path>");
      break;
    case HmiFillPattern.Horizontal:
    case HmiFillPattern.HorizontalDifferentLines:
    case HmiFillPattern.WideHorizontal:
      appendPatternPath(html, `M0 1H${size} M0 ${size / 2 + 1}H${size}`, color, pattern === HmiFillPattern.HorizontalDifferentLines || pattern === HmiFillPattern.WideHorizontal ? 2 : 1);
      break;
    case HmiFillPattern.Vertical:
    case HmiFillPattern.WideVertical:
      appendPatternPath(html, `M1 0V${size} M${size / 2 + 1} 0V${size}`, color, pattern === HmiFillPattern.WideVertical ? 2 : 1);
      break;
    case HmiFillPattern.Cross:
    case HmiFillPattern.SmallBoxes:
    case HmiFillPattern.MediumBoxes:
    case HmiFillPattern.LargeBoxes:
      appendPatternPath(html, `M0 0H${size}V${size}H0Z`, color, 1);
      break;
    case HmiFillPattern.DottedHorizontal:
    case HmiFillPattern.DottedEvenOdd:
    case HmiFillPattern.DottedEvenOddFiner:
    case HmiFillPattern.DottedEvenOddFinest:
    case HmiFillPattern.DottedHorizontalInverted:
    case HmiFillPattern.Dots: {
      const radius = pattern === HmiFillPattern.DottedHorizontalInverted ? "2" : "1";
      html.push("<circle");
      appendAttribute(html, "cx", (size / 4).toString());
      appendAttribute(html, "cy", (size / 4).toString());
      appendAttribute(html, "r", radius);
      appendAttribute(html, "fill", color);
      html.push("></circle><circle");
      appendAttribute(html, "cx", (size * 0.75).toString());
      appendAttribute(html, "cy", (size * 0.75).toString());
      appendAttribute(html, "r", radius);
      appendAttribute(html, "fill", color);
      html.push("></circle>");
      break;
    }
    case HmiFillPattern.Ovals:
      html.push("<ellipse");
      appendAttribute(html, "cx", (size / 2).toString());
      appendAttribute(html, "cy", (size / 2).toString());
      appendAttribute(html, "rx", (size / 3).toString());
      appendAttribute(html, "ry", (size / 4).toString());
      appendAttribute(html, "fill", "none");
      appendAttribute(html, "stroke", color);
      html.push("></ellipse>");
      break;
    case HmiFillPattern.Diamonds:
      appendPatternPath(html, `M${size / 2} 0L${size} ${size / 2}L${size / 2} ${size}L0 ${size / 2}Z`, color, 1);
      break;
    case HmiFillPattern.Scales:
      appendPatternPath(html, `M0 ${size / 2}Q${size / 4} 0 ${size / 2} ${size / 2}T${size} ${size / 2} M-${size / 2} ${size}Q-${size / 4} ${size / 2} 0 ${size}T${size / 2} ${size}`, color, 1);
      break;
    case HmiFillPattern.Waves:
      appendPatternPath(html, `M0 ${size / 2}Q${size / 4} 0 ${size / 2} ${size / 2}T${size} ${size / 2}`, color, 1);
      break;
    case HmiFillPattern.Bricks:
    case HmiFillPattern.BricksDiagonal:
      appendPatternPath(html, `M0 0H${size} M0 ${size / 2}H${size} M${size / 2} 0V${size / 2} M0 ${size / 2}V${size}`, color, 1);
      break;
    default: {
      const leftToRight = pattern === HmiFillPattern.ForwardDiagonal || pattern === HmiFillPattern.DiagonalLeftToRight || pattern === HmiFillPattern.Diagonal || pattern === HmiFillPattern.DiagonalCross || pattern === HmiFillPattern.DiagonalCrossFiner || pattern === HmiFillPattern.DiagonalCrossBold || pattern === HmiFillPattern.WideDiagonalLeftToRight;
      const rightToLeft = pattern === HmiFillPattern.BackwardDiagonal || pattern === HmiFillPattern.DiagonalRightToLeft || pattern === HmiFillPattern.DiagonalCross || pattern === HmiFillPattern.DiagonalCrossFiner || pattern === HmiFillPattern.DiagonalCrossBold || pattern === HmiFillPattern.WideDiagonalRightToLeft;
      const width = pattern === HmiFillPattern.DiagonalCrossBold || pattern === HmiFillPattern.WideDiagonalLeftToRight || pattern === HmiFillPattern.WideDiagonalRightToLeft ? 2 : 1;
      if (leftToRight)
        appendPatternPath(html, `M-${size / 4} ${size / 4}L${size / 4} -${size / 4} M0 ${size}L${size} 0 M${size * 3 / 4} ${size + size / 4}L${size + size / 4} ${size * 3 / 4}`, color, width);
      if (rightToLeft)
        appendPatternPath(html, `M-${size / 4} ${size * 3 / 4}L${size / 4} ${size + size / 4} M0 0L${size} ${size} M${size * 3 / 4} -${size / 4}L${size + size / 4} ${size / 4}`, color, width);
      break;
    }
  }
}

function appendPatternPath(html: string[], data: string, color: string, width: number): void {
  html.push("<path");
  appendAttribute(html, "d", data);
  appendAttribute(html, "stroke", color);
  appendAttribute(html, "stroke-width", width.toString());
  appendAttribute(html, "fill", "none");
  html.push("></path>");
}

function resolveFillAnimationDirection(animation: HmiFillAnimation | undefined, context: HmiHtmlConvertContext): HmiFillDirection | undefined {
  const binding = animation?.directionBinding;
  return binding === undefined ? animation?.direction : resolveTagSnapshotValue(binding, context, value =>
    value === HmiFillDirection.Up || value === HmiFillDirection.Down || value === HmiFillDirection.Left || value === HmiFillDirection.Right
      ? value : undefined);
}

function getSvgFillVector(direction: HmiFillDirection | undefined): [string, string, string, string] {
  switch (direction) {
    case HmiFillDirection.Up:
      return ["0%", "100%", "0%", "0%"];
    case HmiFillDirection.Down:
      return ["0%", "0%", "0%", "100%"];
    case HmiFillDirection.Left:
      return ["100%", "0%", "0%", "0%"];
    default:
      return ["0%", "0%", "100%", "0%"];
  }
}

function getSvgGradientVector(direction: HmiGradientDirection): [string, string, string, string] {
  switch (direction) {
    case HmiGradientDirection.HorizontalFromRight:
      return ["100%", "0%", "0%", "0%"];
    case HmiGradientDirection.VerticalFromTop:
    case HmiGradientDirection.VerticalFromCenter:
      return ["0%", "0%", "0%", "100%"];
    case HmiGradientDirection.VerticalFromBottom:
      return ["0%", "100%", "0%", "0%"];
    case HmiGradientDirection.DiagonalUp:
      return ["0%", "100%", "100%", "0%"];
    case HmiGradientDirection.DiagonalDown:
      return ["0%", "0%", "100%", "100%"];
    default:
      return ["0%", "0%", "100%", "0%"];
  }
}

function getFillGradientId(svgKey: string): string {
  return "hmi-fill-" + svgKey;
}

function getFillPatternId(svgKey: string): string {
  return "hmi-pattern-" + svgKey;
}

function getColorGradientId(svgKey: string): string {
  return "hmi-color-gradient-" + svgKey;
}

function getLineMarkerId(svgKey: string, start: boolean): string {
  return (start ? "hmi-marker-start-" : "hmi-marker-end-") + svgKey;
}

function getFillPattern(item: HmiPaintedScreenItemBase, context: HmiHtmlConvertContext): HmiFillPattern | undefined {
  if ((item instanceof HmiShapeBase || item instanceof HmiWidgetBase || item instanceof HmiWindowBase) && item.fillPattern === undefined && getStaticValue(item.backFillPattern) === 65536)
    return HmiFillPattern.Transparent;
  if (item instanceof HmiShapeBase || item instanceof HmiWidgetBase || item instanceof HmiWindowBase || item instanceof HmiAlarmIndicator || item instanceof HmiDynamicSvg)
    return context.effectiveProperties.tryGetStaticValue<HmiFillPattern>(item, "FillPattern", item.fillPattern).value;
  return undefined;
}

function getPatternColor(item: HmiPaintedScreenItemBase, context: HmiHtmlConvertContext): HmiColor {
  return resolveStaticValue(context.effectiveProperties.resolve(item, "PatternColor", item.patternColor), context, tryConvertFaceplateColorValue)
    ?? (item instanceof HmiShapeBase ? getStrokeColor(item, context) : undefined)
    ?? resolveStaticValue(context.effectiveProperties.resolve(item, "ForegroundColor", item.foregroundColor), context, tryConvertFaceplateColorValue)
    ?? { alpha: 255, red: 0, green: 0, blue: 0 };
}

function tryGetFillPercentage(item: HmiPaintedScreenItemBase, context: HmiHtmlConvertContext): number | undefined {
  const animation = item.fillAnimation;
  if (animation === undefined) return undefined;
  const enabled = tryResolveTagSnapshotValue(animation.enabled, context, value => typeof value === "boolean" ? value : undefined)
    ?? resolveStaticValue(animation.enabled, context, tryConvertFaceplateBooleanValue);
  if (enabled === false) return undefined;

  const snapshot = animation.expressionTagName
    ? context.options.tagValues?.get(context.scopeTagName(animation.expressionTagName)) : undefined;
  const parsed = animation.expression === undefined ? Number.NaN : Number(animation.expression);
  // Classic exposes FillingIndex as a writable property alongside the saved animation.
  const level = item.sourceProperties["WinCC.Filling"] !== undefined
    ? resolveStaticValue(item.fillPercent, context, tryConvertFaceplateDoubleValue) : undefined;
  const value = typeof snapshot === "number" && Number.isFinite(snapshot) ? snapshot : level ?? animation.expressionFallback ?? parsed;
  if (!Number.isFinite(value)) return undefined;

  const expressionMinimum = animation.expressionMinimum ?? 0;
  const expressionMaximum = animation.expressionMaximum ?? 100;
  const normalized = expressionMaximum === expressionMinimum
    ? 0
    : (value - expressionMinimum) / (expressionMaximum - expressionMinimum);
  const fillMinimum = animation.fillMinimum ?? 0;
  const fillMaximum = animation.fillMaximum ?? 100;
  return Math.min(Math.max(fillMinimum + (fillMaximum - fillMinimum) * normalized, 0), 100);
}

function getStrokeColorProperty(item: HmiShapeBase, context: HmiHtmlConvertContext): HmiProperty<HmiColor> | undefined {
  const lineColor = context.effectiveProperties.resolve(item, "LineColor", item.lineColor);
  if (resolveStaticValue(lineColor, context, tryConvertFaceplateColorValue) !== undefined) return lineColor;
  const borderColor = context.effectiveProperties.resolve(item, "BorderColor", item.borderColor);
  if (resolveStaticValue(borderColor, context, tryConvertFaceplateColorValue) !== undefined) return borderColor;
  let foregroundColor = context.effectiveProperties.resolve(item, "ForegroundColor", item.foregroundColor);
  if (!(resolveStaticValue(item.enabled, context, tryConvertFaceplateBooleanValue) ?? true) &&
      (resolveStaticValue(item.useDisabledForegroundColor, context, tryConvertFaceplateBooleanValue) ?? false))
    foregroundColor = context.effectiveProperties.resolve(item, "DisabledForegroundColor", item.disabledForegroundColor) ?? foregroundColor;
  return resolveStaticValue(foregroundColor, context, tryConvertFaceplateColorValue) !== undefined ? foregroundColor : undefined;
}

function getStrokeColor(item: HmiShapeBase, context: HmiHtmlConvertContext): HmiColor {
  return resolveStaticValue(getStrokeColorProperty(item, context), context, tryConvertFaceplateColorValue) ?? { alpha: 255, red: 0, green: 0, blue: 0 };
}

function getFillColor(item: HmiShapeBase, context: HmiHtmlConvertContext): HmiColor | undefined {
  return resolveStaticValue(getFillColorProperty(item, context), context, tryConvertFaceplateColorValue);
}

function getFillColorProperty(item: HmiShapeBase, context: HmiHtmlConvertContext): HmiProperty<HmiColor> | undefined {
  return context.effectiveProperties.resolve(item, "BackgroundColor", item.backgroundColor);
}

function getStrokeWidth(item: HmiShapeBase, context: HmiHtmlConvertContext): number {
  const lineWidth = context.effectiveProperties.tryGetStaticValue<number>(item, "LineWidth", item.lineWidth).value;
  if (lineWidth !== undefined && Number.isFinite(lineWidth) && lineWidth >= 0) return lineWidth;
  if (item instanceof HmiPaintedScreenItemBase) {
    const borderWidth = context.effectiveProperties.tryGetStaticValue<number>(item, "BorderWidth", item.borderWidth).value;
    if (borderWidth !== undefined && Number.isFinite(borderWidth) && borderWidth >= 0) return borderWidth;
  }
  return 1;
}

function getLineStyle(item: HmiShapeBase, context: HmiHtmlConvertContext): HmiLineStyle {
  return context.effectiveProperties.tryGetStaticValue<number>(item, "DashType", item.dashType).value ?? HmiLineStyle.Solid;
}

async function appendButton(
  html: string[],
  button: HmiButton,
  project: IHmiProject | undefined,
  context: HmiHtmlConvertContext,
  signal?: AbortSignal,
): Promise<void> {
  const stateValue = resolveStaticValue(button.state, context, tryConvertFaceplateDoubleValue);
  const state = button.states.find(candidate => candidate.value === stateValue)
    ?? button.states[0];
  const mode = getStaticValue(button.mode);
  const down = isButtonDownVisual(button, context);
  const caption = state?.text ?? (down ? resolveStaticValue(button.alternateText, context, tryConvertFaceplateTextValue) : undefined)
    ?? resolveStaticValue(button.text, context, tryConvertFaceplateTextValue);
  html.push("<button");
  appendCommonAttributes(html, button, context, true, (createButtonStyle(button, state, context) ?? "")
    + (mode === HmiButtonType.Invisible ? "background: transparent !important; border: 0 !important; box-shadow: none !important;" : ""));
  appendAttribute(html, "aria-label", tooltipText(caption, context.options.cultureLcid));
  if (resolveStaticValue(button.toggle, context, tryConvertFaceplateBooleanValue) === true)
    appendAttribute(html, "aria-pressed", resolveStaticValue(button.pressed, context, tryConvertFaceplateBooleanValue) === true ? "true" : "false");
  const enabled = button.enabled === undefined || resolveStaticValue(button.enabled, context, tryConvertFaceplateBooleanValue) === true;
  if (!enabled) {
    appendAttribute(html, "disabled", "disabled");
  }
  if (mode === HmiButtonType.Invisible) {
    html.push("></button>");
    return;
  }
  const alternateImage = down ? resolveStaticValue(button.alternateImage, context, tryConvertFaceplateImageValue) : undefined;
  let image = state?.image ?? alternateImage
    ?? resolveStaticValue(button.image, context, tryConvertFaceplateImageValue);
  let imageKey = state?.image !== undefined
    ? (state.imageBackgroundTransparent ?? resolveStaticValue(button.imageBackgroundTransparent, context, tryConvertFaceplateBooleanValue)) === true
      ? state.imageBackgroundColor ?? resolveStaticValue(button.imageBackgroundColor, context, tryConvertFaceplateColorValue) : undefined
    : alternateImage !== undefined
      ? getImageColorKey(button.alternateImageBackgroundTransparent, button.alternateImageBackgroundColor, context)
      : getImageColorKey(button.imageBackgroundTransparent, button.imageBackgroundColor, context);
  const disabledImageMode = getStaticValue(button.disabledImageMode);
  const showDisabledAppearance = !enabled && resolveStaticValue(button.showDisabledState, context, tryConvertFaceplateBooleanValue) === true;
  if (
    showDisabledAppearance &&
    (disabledImageMode === HmiDisabledImageMode.Reference ||
      disabledImageMode === HmiDisabledImageMode.Imported)
  ) {
    const disabledImage = resolveStaticValue(button.disabledImage, context, tryConvertFaceplateImageValue);
    image = disabledImage ??
      (resolveStaticValue(button.disabledImageFallbackToNormal, context, tryConvertFaceplateBooleanValue) !== false ? image : undefined);
    if (disabledImage !== undefined)
      imageKey = getImageColorKey(button.disabledImageBackgroundTransparent, button.disabledImageBackgroundColor, context);
  }
  const imageUri = mode === HmiButtonType.Text || mode === HmiButtonType.TextList || mode === HmiButtonType.TextCheckBack ? undefined : await resolveImageUri(image, project, signal, context.options.cultureLcid);
  const hasImage = imageUri !== undefined && imageUri.trim() !== "";
  const imageFallback = mode === HmiButtonType.GraphicOrText && hasImage;
  const overlay = hasImage && resolveStaticValue(button.overlayContent, context, tryConvertFaceplateBooleanValue) === true;
  if (imageFallback) html.push(" data-hmi-button-image-fallback");
  html.push(">");
  if (hasImage) {
    if (overlay)
      html.push('<span data-hmi-button-content data-hmi-button-overlay style="display: grid;grid-template-columns: minmax(0, 1fr);grid-template-rows: minmax(0, 1fr);width: 100%;height: 100%;min-width: 0;min-height: 0;overflow: hidden;">',
        '<span data-hmi-button-graphic style="grid-area: 1 / 1;min-width: 0;min-height: 0;width: 100%;height: 100%;">');
    else
      html.push('<span data-hmi-button-content style="display: flex;flex-direction: column;width: 100%;height: 100%;min-width: 0;min-height: 0;align-items: center;justify-content: center;overflow: hidden;">',
        '<span data-hmi-button-graphic style="flex: 1 1 0;min-width: 0;min-height: 0;width: 100%;">');
    appendButtonImage(
      html,
      button,
      imageUri,
      showDisabledAppearance && disabledImageMode === HmiDisabledImageMode.Grayscale,
      imageKey,
      context,
    );
    html.push("</span>");
  }
  if (mode !== HmiButtonType.Graphic && mode !== HmiButtonType.GraphicList && mode !== HmiButtonType.GraphicCheckBack)
    appendButtonCaption(html, button, state, caption, hasImage, imageFallback, overlay, context);
  if (hasImage) html.push("</span>");
  html.push("</button>");
}

function isButtonDownVisual(button: HmiButton, context: HmiHtmlConvertContext): boolean {
  return resolveStaticValue(button.pressed, context, tryConvertFaceplateBooleanValue) === true && resolveStaticValue(button.downStateSameAsUp, context, tryConvertFaceplateBooleanValue) !== true;
}

function getButtonPressedContentOffset(button: HmiButton, context: HmiHtmlConvertContext): number {
  const offset = resolveStaticValue(button.pressedContentOffset, context, tryConvertFaceplateDoubleValue) ?? 0;
  return isButtonDownVisual(button, context) && Number.isFinite(offset) && offset > 0 ? offset : 0;
}

function appendButtonCaption(html: string[], button: HmiButton, state: HmiState | undefined,
  caption: HmiMultilingualText | undefined, boundedLayout: boolean, hidden: boolean, overlay: boolean, context: HmiHtmlConvertContext): void {
  const captionBlink = getButtonCaptionBlink(button, state, context);
  const captionColor = state?.captionColor ?? state?.foregroundColor ?? resolveStaticValue(button.captionColor, context, tryConvertFaceplateColorValue);
  const wrapped = boundedLayout || captionBlink !== undefined || captionColor !== undefined;
  if (wrapped) {
    html.push("<span data-hmi-button-caption");
    if (hidden) html.push(" hidden");
    html.push(' style="');
    if (overlay) html.push("grid-area: 1 / 1;z-index: 1;min-width: 0;min-height: 0;width: 100%;height: 100%;overflow: hidden;");
    else if (boundedLayout) html.push("flex: 0 0 auto;width: 100%;max-width: 100%;");
    if (captionBlink !== undefined) html.push("animation: hmi-caption-color-flash " + captionBlink.duration + "s steps(1, end) infinite;");
    else if (captionColor !== undefined) html.push("color: " + colorToCss(captionColor) + ";");
    html.push('\">');
  }
  if (overlay) {
    const x = getStaticValue(button.horizontalAlignment) ?? HmiHorizontalAlignment.Center;
    const y = getStaticValue(button.verticalAlignment) ?? HmiVerticalAlignment.Center;
    html.push('<span data-hmi-button-caption-layout');
    const imageHorizontal = getStaticValue(button.imageHorizontalAlignment);
    if (resolveStaticValue(button.avoidImageCaptionOverlap, context, tryConvertFaceplateBooleanValue) === true && x === imageHorizontal &&
        (x === HmiHorizontalAlignment.Left || x === HmiHorizontalAlignment.Right))
      appendAttribute(html, 'data-hmi-button-caption-avoid-image', x === HmiHorizontalAlignment.Left ? 'start' : 'end');
    html.push(' style="display: flex;box-sizing: border-box;width: 100%;height: 100%;min-width: 0;min-height: 0;justify-content: ' + horizontalAlignmentToFlexCss(x) + ';align-items: ' + verticalAlignmentToCss(y) + ';">');
  }
  const offset = getButtonPressedContentOffset(button, context);
  if (button.captionPadding) {
    const padding = button.captionPadding;
    html.push('<span data-hmi-button-caption-padding style="display: inline-block;box-sizing: border-box;max-width: 100%;padding: ' +
      [padding.top, padding.right, padding.bottom, padding.left].map(edge => toCss(resolveStaticValue(edge, context, tryConvertFaceplateDoubleValue) ?? 0) + 'px').join(' ') + ';">');
  }
  if (offset > 0) html.push('<span data-hmi-button-pressed-caption style="display: inline-block;transform: translate(' + toCss(offset) + 'px, ' + toCss(offset) + 'px);">');
  appendFormattedText(html, button, caption, context);
  if (offset > 0) html.push("</span>");
  if (button.captionPadding) html.push("</span>");
  if (overlay) html.push("</span>");
  if (wrapped) html.push("</span>");
}

function getImageColorKey(enabled: HmiProperty<boolean> | undefined, color: HmiProperty<HmiColor> | undefined, context: HmiHtmlConvertContext): HmiColor | undefined {
  return resolveStaticValue(enabled, context, tryConvertFaceplateBooleanValue) === true ? resolveStaticValue(color, context, tryConvertFaceplateColorValue) : undefined;
}

function appendButtonImage(html: string[], button: HmiButton, imageUri: string, grayscale: boolean, imageKey: HmiColor | undefined, context: HmiHtmlConvertContext): void {
  const horizontal = getStaticValue(button.imageHorizontalAlignment);
  const vertical = getStaticValue(button.imageVerticalAlignment);
  const aligned = button.imageHorizontalAlignment !== undefined || button.imageVerticalAlignment !== undefined;
  if (aligned) {
    const x = horizontal === HmiHorizontalAlignment.Left ? "start" : horizontal === HmiHorizontalAlignment.Center ? "center" : horizontal === HmiHorizontalAlignment.Right ? "end" : "stretch";
    const y = vertical === HmiVerticalAlignment.Top ? "start" : vertical === HmiVerticalAlignment.Center ? "center" : vertical === HmiVerticalAlignment.Bottom ? "end" : "stretch";
    html.push("<span data-hmi-button-image-layout");
    appendAttribute(html, "data-image-horizontal", x);
    appendAttribute(html, "data-image-vertical", y);
    html.push(' style="display: grid;grid-template-columns: minmax(0, 1fr);grid-template-rows: minmax(0, 1fr);width: 100%;height: 100%;overflow: hidden;justify-items: ' + x + ";align-items: " + y + ';">');
  }
  const offset = horizontal !== undefined && horizontal !== HmiHorizontalAlignment.Stretch ? getButtonPressedContentOffset(button, context) : 0;
  // Keep the native size in fresh markup, including after the runtime redraws it.
  const naturalSize = horizontal !== undefined && horizontal !== HmiHorizontalAlignment.Stretch
    && vertical !== undefined && vertical !== HmiVerticalAlignment.Stretch;
  appendInnerImage(html, imageUri, grayscale, offset, imageKey, getStaticValue(button.graphicStretchMode), naturalSize);
  if (aligned) html.push("</span>");
}

function getButtonCaptionBlink(button: HmiButton, state: HmiState | undefined, context: HmiHtmlConvertContext) {
  if ((state?.captionColor ?? state?.foregroundColor) === undefined)
    return resolveColorFlash(button.captionColor, context);
  return undefined;
}

function createButtonStyle(button: HmiButton, state: HmiState | undefined, context: HmiHtmlConvertContext): string | null {
  const captionColor = resolveStaticValue(button.captionColor, context, tryConvertFaceplateColorValue);
  const stateHasCaptionColor = (state?.captionColor ?? state?.foregroundColor) !== undefined;
  const captionBlink = getButtonCaptionBlink(button, state, context);
  let style = hasThicknessEdges(button.padding) ? "" : "padding: 0;";
  style += "display: flex;";
  if (context.effectiveProperties.resolve(button, "HorizontalAlignment", button.horizontalAlignment) === undefined) style += "justify-content: center;text-align: center;";
  if (context.effectiveProperties.resolve(button, "VerticalAlignment", button.verticalAlignment) === undefined) style += "align-items: center;";
  if (captionBlink) {
    style += `--hmi-caption-color-off: ${colorToCss(captionBlink.primary)};`;
    style += `--hmi-caption-color-on: ${colorToCss(captionBlink.alternate)};`;
    style += `color: ${colorToCss(captionBlink.primary)};`;
  } else if (!stateHasCaptionColor && captionColor !== undefined) {
    style += `color: ${colorToCss(captionColor)};`;
  }
  switch (getStaticValue(button.shape)) {
    case HmiButtonShape.Rectangle:
      style += "border-radius: 0px;";
      break;
    case HmiButtonShape.Ellipse:
      style += "border-radius: 50%;overflow: hidden;";
      break;
  }
  style += createStateStyle(state) ?? "";
  const borderWidth = resolveStaticValue(button.threeDBorderWidth, context, tryConvertFaceplateDoubleValue) ?? 0;
  if (borderWidth <= 0)
    return style || null;

  let topColor = resolveStaticValue(button.threeDBorderTopColor, context, tryConvertFaceplateColorValue);
  let bottomColor = resolveStaticValue(button.threeDBorderBottomColor, context, tryConvertFaceplateColorValue);
  topColor ??= bottomColor;
  bottomColor ??= topColor;
  if (isButtonDownVisual(button, context)) [topColor, bottomColor] = [bottomColor, topColor];
  const top = topColor === undefined ? "currentColor" : colorToCss(topColor);
  const bottom = bottomColor === undefined ? "currentColor" : colorToCss(bottomColor);
  const width = toCss(borderWidth);
  // The bevel is an inner paint layer, not a replacement for the normal frame.
  style += `box-shadow: inset ${width}px 0 0 ${top}, inset 0 ${width}px 0 ${top}, ` +
    `inset -${width}px 0 0 ${bottom}, inset 0 -${width}px 0 ${bottom};`;
  const padding = hasThicknessEdges(button.padding) ? button.padding : undefined;
  style += `padding: ${toCss(borderWidth + (padding ? (resolveStaticValue(padding.top, context, tryConvertFaceplateDoubleValue) ?? 0) : 2))}px ` +
    `${toCss(borderWidth + (padding ? (resolveStaticValue(padding.right, context, tryConvertFaceplateDoubleValue) ?? 0) : 6))}px ` +
    `${toCss(borderWidth + (padding ? (resolveStaticValue(padding.bottom, context, tryConvertFaceplateDoubleValue) ?? 0) : 2))}px ` +
    `${toCss(borderWidth + (padding ? (resolveStaticValue(padding.left, context, tryConvertFaceplateDoubleValue) ?? 0) : 6))}px;`;
  return style;
}

function createStateStyle(state: HmiState | undefined, includeForeground = true): string | null {
  if (!state) return null;

  const style: string[] = [];
  if (state.backgroundColor)
    style.push(`background-color: ${colorToCss(state.backgroundColor)};`);
  const foregroundColor = state.captionColor ?? state.foregroundColor;
  if (includeForeground && foregroundColor)
    style.push(`color: ${colorToCss(foregroundColor)};`);
  if (state.borderColor)
    style.push(`border-color: ${colorToCss(state.borderColor)};`);
  return style.length === 0 ? null : style.join("");
}

function appendInput(html: string[], ioField: HmiIOField, context: HmiHtmlConvertContext): void {
  const unitProperty = context.effectiveProperties.resolve(ioField, "engineeringUnitText", ioField.engineeringUnitText);
  const unit = resolveTagSnapshotValue(unitProperty, context, tryConvertFaceplateTextValue)?.getText(context.options.cultureLcid);
  const hasUnit = unit !== undefined && unit !== "";
  if (hasUnit) {
    html.push("<div data-hmi-io-field-unit-container");
    appendCommonAttributes(html, ioField, context, true,
      "display: flex;align-items: center;gap: .25em;box-sizing: border-box;overflow: hidden;" + createFontWritingModeStyle(ioField.font), false);
    html.push('>');
  }
  html.push("<input");
  if (hasUnit) {
    appendAttribute(html, "id", ioField.name);
    appendStaticAttribute(html, "tabindex", ioField.tabIndex);
    appendHotKeyAttributes(html, ioField);
    const focusWidth = getStaticValue(ioField.focusWidth);
    const hasFocusWidth = focusWidth !== undefined && Number.isFinite(focusWidth) && focusWidth >= 0;
    if (getStaticValue(ioField.focusColor) !== undefined || hasFocusWidth) appendAttribute(html, "data-hmi-focus-appearance", "true");
    appendAttribute(html, "style", "flex: 1;min-width: 0;width: 0;height: 100%;box-sizing: border-box;border: 0;background: transparent;color: inherit;font: inherit;text-align: inherit;" +
      (usesDisabledForeground(ioField, context) ? "text-shadow: inherit;" : ""));
    appendAttribute(html, "aria-description", unit);
  } else appendCommonAttributes(html, ioField, context, undefined, createFontWritingModeStyle(ioField.font));
  if (unitProperty !== undefined) html.push(' data-engineering-unit="', escapeHtml(unit ?? ""), '"');
  if (unitProperty?.kind === HmiPropertyKind.Tag) appendAttribute(html, "data-engineering-unit-tag", (unitProperty as HmiTagProperty<HmiMultilingualText>).tagName);
  if (!isPreviewEnabled(ioField, context)) appendAttribute(html, "disabled", "disabled");
  const processValue = context.effectiveProperties.resolve(ioField, "processValue", ioField.processValue);
  const format = getStaticValue(ioField.outputFormat);
  const mode = resolveFieldMode(ioField, context);
  const output = resolveStaticValue(ioField.text, context, tryConvertFaceplateTextValue);
  let text = resolveStaticValue(processValue, context, value => typeof value === "string" || typeof value === "number" ? String(value) : undefined)
    ?? resolveIoFieldOutputSnapshot(ioField, format, mode, context)
    ?? (output instanceof HmiMultilingualText ? output.getDisplayText(context.options.cultureLcid) : output == null ? undefined : String(output));
  if (!text?.trim() && ioField.text?.kind === HmiPropertyKind.Expression)
    text = (ioField.text as HmiExpressionProperty<HmiMultilingualText>).expression;
  const integerFormat = /^\{I(\d+)\}$/.exec(format ?? "");
  const digits = integerFormat ? Number(integerFormat[1]) : 0;
  if (digits > 0 && digits <= 32 && /^-?\d+$/.test(text ?? ""))
    text = text!.startsWith("-") ? "-" + text!.slice(1).padStart(digits, "0") : text!.padStart(digits, "0");
  const maskInput = ioField.inputBehavior?.hiddenInput ?? ioField.maskInput;
  const maskSnapshot = tryResolveTagSnapshotValue(maskInput, context, value => typeof value === "boolean" ? value : undefined);
  const masked = maskSnapshot ?? resolveStaticValue(maskInput, context, tryConvertFaceplateBooleanValue);
  const picker = (!maskInput || masked === false) ? context.options.dateTimeInput?.(ioField, tryWindowsCultureName(context.options.cultureLcid) ?? "en") : undefined;
  appendAttribute(html, "value", picker?.text ?? text);
  if (picker && !isFieldReadOnly(ioField,mode,context)) {
    appendAttribute(html, "data-date-part", picker.part);
    appendAttribute(html, "data-date-initial", picker.initial);
    appendAttribute(html, "aria-haspopup", "dialog");
  }
  if (picker || isFieldReadOnly(ioField, mode, context))
    appendAttribute(html, "readonly", "readonly");
  if (mode !== HmiInputOutputMode.Output && masked === true)
    appendAttribute(html, "type", "password");
  const fieldLength = resolveStaticValue(ioField.fieldLength, context, tryConvertFaceplateInt32Value);
  if (fieldLength !== undefined)
    appendAttribute(html, "maxlength", fieldLength.toString());
  html.push(">");
  if (hasUnit) html.push('<span data-hmi-engineering-unit style="flex: 0 0 auto;max-width: 100%;overflow: hidden;white-space: pre;">', escapeHtml(unit), '</span></div>');
}

function resolveFieldMode(field: HmiTextWidgetBase, context: HmiHtmlConvertContext): HmiInputOutputMode | undefined {
  function toMode(value: number | undefined): HmiInputOutputMode | undefined {
    return value === HmiInputOutputMode.Output || value === HmiInputOutputMode.Input ||
      value === HmiInputOutputMode.InputOutput ? value : undefined;
  }
  const property = field.inputBehavior?.fieldMode;
  return toMode(tryGetFiniteNumberSnapshot(property, context)) ?? toMode(getStaticValue(property));
}

function isFieldReadOnly(field: HmiTextWidgetBase, mode: HmiInputOutputMode | undefined, context: HmiHtmlConvertContext): boolean {
  if (mode === HmiInputOutputMode.Output) return true;
  const writing = field.inputBehavior?.enableWriting;
  const enabled = tryResolveTagSnapshotValue(writing, context, value => typeof value === "boolean" ? value : undefined);
  if (enabled !== undefined) return !enabled;
  if (field.readOnly === undefined || (mode !== undefined && getStaticValue(field.inputBehavior?.fieldMode) === HmiInputOutputMode.Output))
    return resolveStaticValue(writing, context, tryConvertFaceplateBooleanValue) === false;
  const readOnly = field instanceof HmiSymbolicIOField
    ? getStaticValue(field.readOnly) : resolveStaticValue(field.readOnly, context, tryConvertFaceplateBooleanValue);
  return readOnly === true;
}

function resolveIoFieldOutputSnapshot(field: HmiIOField, format: string | undefined, mode: HmiInputOutputMode | undefined,
  context: HmiHtmlConvertContext): string | undefined {
  const output = tryResolveTagSnapshotValue<unknown>(field.text, context, value => value);
  const minimum = tryGetFiniteNumberSnapshot(field.minimumValue, context);
  const maximum = tryGetFiniteNumberSnapshot(field.maximumValue, context);
  const savedOutputOnly = getStaticValue(field.inputBehavior?.fieldMode) === HmiInputOutputMode.Output;
  const modeChangedOutput = mode !== undefined && (mode === HmiInputOutputMode.Output) !== savedOutputOnly;
  if (output === undefined && minimum === undefined && maximum === undefined && !modeChangedOutput)
    return undefined;
  return field.formatPreviewOutput(output, format,
    minimum ?? resolveStaticValue(field.minimumValue, context, tryConvertFaceplateDoubleValue),
    maximum ?? resolveStaticValue(field.maximumValue, context, tryConvertFaceplateDoubleValue),
    mode);
}

function appendBar(html: string[], bar: HmiBar, context: HmiHtmlConvertContext): void {
  const [minimum, maximum] = resolveScaleRange(bar, context);
  const value = resolveScaleValue(bar, minimum, maximum, context);
  const direction = resolveTagSnapshotValue(bar.fillDirection, context, value =>
    value === 0 || value === 1 || value === 2 || value === 3 ? value as HmiFillDirection : undefined) ?? HmiFillDirection.Right;
  const showScale = resolveBarFlag(bar.showScale, context);
  const showThresholds = resolveBarFlag(bar.showLimitRanges, context, true) &&
    bar.thresholds.some(threshold => isBarThresholdMonitored(threshold, context));
  const indicators = resolveBarRangeIndicators(bar, context);
  if (showScale || showThresholds || indicators.below !== undefined || indicators.above !== undefined ||
      getBarFillOrigin(bar, minimum, maximum, value, context) !== undefined) {
    const vertical = direction === HmiFillDirection.Up || direction === HmiFillDirection.Down;
    const scaleAfter = resolveBarFlag(bar.scaleAfterBar, context, true);
    const scaleBefore = showScale && !scaleAfter;
    const markerSide = showThresholds && bar.thresholdsUseSideArrows
      ? vertical ? (scaleAfter ? HmiTickDirection.Left : HmiTickDirection.Right)
                 : (scaleAfter ? HmiTickDirection.Up : HmiTickDirection.Down)
      : undefined;
    html.push("<div");
    appendCommonAttributes(html, bar, context, true, showScale
      ? vertical
        ? "display: flex; flex-direction: row; align-items: stretch; gap: 4px;"
        : "display: flex; flex-direction: column; align-items: stretch; gap: 2px;"
      : "display: flex; align-items: stretch;");
    appendAttribute(html, "data-hmi-bar", "true");
    appendAttribute(html, "data-fill-direction", HmiFillDirection[direction]);
    if (showScale)
      appendAttribute(html, "data-scale-side", vertical ? scaleBefore ? "Left" : "Right" : scaleBefore ? "Top" : "Bottom");
    html.push(">");
    if (scaleBefore)
      appendScaleMarks(html, bar, minimum, maximum, direction, vertical, false, false, context);
    appendBarMeterRegion(html, bar, minimum, maximum, value, direction, vertical, markerSide, scaleAfter, indicators, context);
    if (showScale && !scaleBefore)
      appendScaleMarks(html, bar, minimum, maximum, direction, vertical, true, false, context);
    html.push("</div>");
    return;
  }
  html.push("<meter");
  appendCommonAttributes(html, bar, context, true, getBarDirectionStyle(direction) + getBarFillOverrideStyle(bar, context));
  appendBarColorAttributes(html, bar, context);
  appendAttribute(html, "data-fill-direction", HmiFillDirection[direction]);
  appendAttribute(html, "min", toCss(minimum));
  appendAttribute(html, "max", toCss(maximum));
  appendAttribute(html, "value", toCss(value));
  html.push(`>${toCss(value)}</meter>`);
}

function appendBarMeterRegion(
  html: string[],
  bar: HmiBar,
  minimum: number,
  maximum: number,
  value: number,
  direction: HmiFillDirection,
  vertical: boolean,
  markerSide: HmiTickDirection | undefined,
  scaleAfter: boolean,
  indicators: BarRangeIndicators,
  context: HmiHtmlConvertContext,
): void {
  const { rawValue, below, above } = indicators;
  const scaleSideIndicators = bar.showScaleRangeIndicators && (below !== undefined || above !== undefined);
  html.push("<div");
  appendAttribute(html, "data-hmi-bar-meter", "true");
  let style = "position: relative; display: flex; flex: 1; min-width: 0; min-height: 0;";
  if (!vertical && (markerSide !== undefined || scaleSideIndicators))
    style += " flex-direction: column;";
  appendAttribute(html, "style", style);
  html.push(">");
  if (scaleSideIndicators && !scaleAfter)
    appendBarRangeIndicatorStrip(html, bar, direction, vertical, false, indicators, context);
  if (markerSide === HmiTickDirection.Left || markerSide === HmiTickDirection.Up)
    appendBarThresholdStrip(html, bar, minimum, maximum, direction, markerSide, context);
  appendBarMeter(html, bar, minimum, maximum, value, direction, vertical, context);
  if (markerSide === HmiTickDirection.Right || markerSide === HmiTickDirection.Down)
    appendBarThresholdStrip(html, bar, minimum, maximum, direction, markerSide, context);
  else if (markerSide === undefined)
    appendBarThresholds(html, bar, minimum, maximum, direction, context);
  if (scaleSideIndicators) {
    if (scaleAfter)
      appendBarRangeIndicatorStrip(html, bar, direction, vertical, true, indicators, context);
  } else if (below !== undefined) {
    appendBarOutOfRangeArrow(html, direction, true, rawValue, below, "#000000", 12);
  } else if (above !== undefined) {
    appendBarOutOfRangeArrow(html, direction, false, rawValue, above, "#000000", 12);
  }
  html.push("</div>");
}

function appendBarThresholdStrip(
  html: string[], bar: HmiBar, minimum: number, maximum: number,
  direction: HmiFillDirection, side: HmiTickDirection, context: HmiHtmlConvertContext,
): void {
  html.push("<div");
  appendAttribute(html, "data-hmi-bar-threshold-strip", side === HmiTickDirection.Up ? "Top" : side === HmiTickDirection.Down ? "Bottom" : side);
  appendAttribute(html, "style", "position: relative; flex: 0 1 8px; min-width: 0; min-height: 0; overflow: hidden;");
  html.push(">");
  appendBarThresholds(html, bar, minimum, maximum, direction, context, side);
  html.push("</div>");
}

function appendBarMeter(
  html: string[],
  bar: HmiBar,
  minimum: number,
  maximum: number,
  value: number,
  direction: HmiFillDirection,
  vertical: boolean,
  context: HmiHtmlConvertContext,
): void {
  const origin = getBarFillOrigin(bar, minimum, maximum, value, context);
  if (origin !== undefined) {
    appendBarOriginMeter(html, bar, minimum, maximum, value, origin, direction, context);
    return;
  }
  html.push("<meter");
  appendBarColorAttributes(html, bar, context);
  let meterStyle = `${vertical ? "height: 100%;" : "width: 100%;"} flex: 1; min-width: 0; min-height: 0;${getBarDirectionStyle(direction)}`;
  const disabledColor = getStaticValue(bar.enabled) === false && getStaticValue(bar.useDisabledForegroundColor) === true
    ? context.effectiveProperties.resolve(bar, "DisabledForegroundColor", bar.disabledForegroundColor)
    : undefined;
  const fillColor = disabledColor === undefined ? getStaticValue(getBarThresholdFillColor(bar, context) ??
    (resolveBarFlag(bar.useThresholdFillColors, context)
      ? context.effectiveProperties.resolve(bar, "ForegroundColor", bar.foregroundColor) : undefined)) : undefined;
  if (fillColor !== undefined) meterStyle += `color: ${colorToCss(fillColor)};`;
  meterStyle += getBarFillOverrideStyle(bar, context);
  appendAttribute(html, "style",
    meterStyle);
  appendAttribute(html, "min", toCss(minimum));
  appendAttribute(html, "max", toCss(maximum));
  appendAttribute(html, "value", toCss(value));
  html.push(`>${toCss(value)}</meter>`);
}

function getBarFillOrigin(bar: HmiBar, minimum: number, maximum: number, value: number, context: HmiHtmlConvertContext): number | undefined {
  const origin = resolveBarNumber(bar.originValue, context);
  if (!Number.isFinite(minimum) || !Number.isFinite(maximum) ||
      !Number.isFinite(value) || !Number.isFinite(maximum - minimum) || maximum <= minimum)
    return undefined;
  if (origin === undefined) return usesNonlinearBarMapping(bar, minimum, maximum, context) || getBarBitmapRows(bar, context) !== undefined || isBarHatch(bar, context) || isBarGradient(bar, context) ? minimum : undefined;
  return Number.isFinite(origin) ? origin : undefined;
}

function appendBarOriginMeter(html: string[], bar: HmiBar, minimum: number, maximum: number,
  value: number, origin: number, direction: HmiFillDirection, context: HmiHtmlConvertContext): void {
  const originPercent = Math.min(100, Math.max(0, getScaleRatio(bar, minimum, maximum, origin, context) * 100));
  html.push("<div");
  appendAttribute(html, "data-hmi-bar-origin-meter", "true");
  appendAttribute(html, "style", "position: relative; flex: 1; min-width: 0; min-height: 0; overflow: hidden; background: var(--hmi-bar-track-background, #eeeeee);");
  html.push("><meter");
  appendAttribute(html, "style", "position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0;");
  appendAttribute(html, "min", toCss(minimum));
  appendAttribute(html, "max", toCss(maximum));
  appendAttribute(html, "value", toCss(value));
  html.push(`>${toCss(value)}</meter>`);
  const disabledColor = getStaticValue(bar.enabled) === false && getStaticValue(bar.useDisabledForegroundColor) === true
    ? context.effectiveProperties.resolve(bar, "DisabledForegroundColor", bar.disabledForegroundColor) : undefined;
  const paints = bar.segmentThresholdColors !== undefined && disabledColor === undefined
    ? resolveBarLimitPaints(bar, value, origin, context) : [{ endpoint: value, color: undefined }];
  for (const [index, { endpoint, color }] of paints.entries()) {
    const endPercent = Math.min(100, Math.max(0, getScaleRatio(bar, minimum, maximum, endpoint, context) * 100));
    appendBarOriginFill(html, bar, origin, originPercent, endPercent, direction, disabledColor, color, index > 0, context);
  }
  html.push("</div>");
}

function appendBarOriginFill(html: string[], bar: HmiBar, origin: number, originPercent: number,
  endPercent: number, direction: HmiFillDirection, disabledColor: HmiProperty<HmiColor> | undefined,
  limitColor: HmiColor | undefined, segment: boolean, context: HmiHtmlConvertContext): void {
  const start = Math.min(originPercent, endPercent);
  const length = Math.abs(endPercent - originPercent);
  const position = direction === HmiFillDirection.Up
    ? `left: 0; right: 0; bottom: ${toCss(start)}%; height: ${toCss(length)}%;`
    : direction === HmiFillDirection.Down
      ? `left: 0; right: 0; top: ${toCss(start)}%; height: ${toCss(length)}%;`
      : direction === HmiFillDirection.Left
        ? `top: 0; bottom: 0; right: ${toCss(start)}%; width: ${toCss(length)}%;`
        : `top: 0; bottom: 0; left: ${toCss(start)}%; width: ${toCss(length)}%;`;
  html.push("<span");
  appendAttribute(html, "aria-hidden", "true");
  appendAttribute(html, segment ? "data-hmi-bar-limit-segment" : "data-hmi-bar-origin-fill", "true");
  appendAttribute(html, "data-origin-value", toCss(origin));
  const style = ["position: absolute; pointer-events: none; background: currentColor; " + position];
  const thresholdColor = limitColor === undefined ? getBarThresholdFillColor(bar, context) : staticProperty(limitColor);
  if (disabledColor !== undefined) appendColorStyle(style, "color", disabledColor);
  else if (thresholdColor !== undefined) appendColorStyle(style, "color", thresholdColor);
  style.push(getBarFillOverrideStyle(bar, context, limitColor));
  style.push(getBarGradientStyle(bar, context));
  appendBarNativeGradientAttributes(html, bar, context, limitColor);
  const bitmapRows = getBarBitmapRows(bar, context);
  if (bitmapRows !== undefined || isBarHatch(bar, context)) {
    appendAttribute(html, "data-hmi-bar-bitmap", bitmapRows);
    if (isBarHatch(bar, context)) appendAttribute(html, "data-hmi-bar-hatch-style", toCss(getStaticValue(context.effectiveProperties.resolve(bar, "HatchStyle", bar.hatchStyle)) ?? -1));
    const patternColor = getStaticValue(context.effectiveProperties.resolve(bar, "PatternColor", bar.patternColor)) ?? hmiColorFromArgb(255, 0, 0, 0);
    appendAttribute(html, "data-hmi-bar-pattern-color", colorToCss(patternColor));
  }
  appendAttribute(html, "style", style.join(""));
  html.push("></span>");
}

function getBarBitmapRows(bar: HmiBar, context: HmiHtmlConvertContext): string | undefined {
  if (getStaticValue(context.effectiveProperties.resolve(bar, "FillStyle", bar.fillStyle)) !== HmiBarFillStyle.BitmapPattern) return undefined;
  const rows = getStaticValue(context.effectiveProperties.resolve(bar, "BitmapPatternRows", bar.bitmapPatternRows));
  return rows !== undefined && /^[0-9a-f]{16}$/i.test(rows) ? rows.toLowerCase() : undefined;
}

function isBarHatch(bar: HmiBar, context: HmiHtmlConvertContext): boolean {
  return getStaticValue(context.effectiveProperties.resolve(bar, "FillStyle", bar.fillStyle)) === HmiBarFillStyle.HatchPattern;
}

function isBarGradient(bar: HmiBar, context: HmiHtmlConvertContext): boolean {
  return getStaticValue(context.effectiveProperties.resolve(bar, "FillStyle", bar.fillStyle)) === HmiBarFillStyle.Gradient;
}

function getBarGradientStyle(bar: HmiBar, context: HmiHtmlConvertContext): string {
  if (hasBarNativeGradient(bar, context)) return "background-color: transparent;";
  const endColor = getStaticValue(context.effectiveProperties.resolve(bar, "FillEndColor", bar.fillEndColor));
  if (!isBarGradient(bar, context) || endColor === undefined) return "";
  const direction = bar.fillGradientDirection ?? (bar.fillGradientAxis?.toLowerCase() === "vertical"
    ? HmiGradientDirection.VerticalFromTop : HmiGradientDirection.HorizontalFromLeft);
  const configuredStop = getStaticValue(context.effectiveProperties.resolve(bar, "FillGradientStop", bar.fillGradientStop)) ?? 100;
  const stop = Number.isFinite(configuredStop) ? Math.min(100, Math.max(0, configuredStop)) : 100;
  // Generic value-rectangle gradient, not WinCC's quantized category-16 GDI+ brush.
  // currentColor retains disabled, threshold and explicit fill priorities.
  const stops = direction === HmiGradientDirection.HorizontalFromCenter || direction === HmiGradientDirection.VerticalFromCenter
    ? `${colorToCss(endColor)} ${toCss(50 - stop / 2)}%, currentColor 50%, ${colorToCss(endColor)} ${toCss(50 + stop / 2)}%`
    : `currentColor 0%, ${colorToCss(endColor)} ${toCss(stop)}%`;
  return `background-color: transparent; background-image: linear-gradient(${gradientDirectionToCss(direction)}, ${stops});`;
}

function hasBarNativeGradient(bar: HmiBar, context: HmiHtmlConvertContext): boolean {
  return isBarGradient(bar, context) && context.effectiveProperties.resolve(bar, "GradientMode", bar.gradientMode) !== undefined;
}

function appendBarNativeGradientAttributes(html: string[], bar: HmiBar, context: HmiHtmlConvertContext, limitColor: HmiColor | undefined): void {
  if (!hasBarNativeGradient(bar, context)) return;
  const mode = getStaticValue(context.effectiveProperties.resolve(bar, "GradientMode", bar.gradientMode)) ?? -1;
  appendAttribute(html, "data-hmi-bar-gradient-mode", toCss(mode));
  if (!Number.isInteger(mode) || mode < 0 || mode > 3) return;
  const disabled = getStaticValue(bar.enabled) !== true && getStaticValue(bar.useDisabledForegroundColor) === true
    ? context.effectiveProperties.resolve(bar, "DisabledForegroundColor", bar.disabledForegroundColor) : undefined;
  const start = getStaticValue(disabled) ?? limitColor ?? getStaticValue(getBarThresholdFillColor(bar, context) ??
    context.effectiveProperties.resolve(bar, "FillColor", bar.fillColor) ??
    context.effectiveProperties.resolve(bar, "ForegroundColor", bar.foregroundColor)) ?? hmiColorFromArgb(255, 0, 0, 0);
  const end = getStaticValue(context.effectiveProperties.resolve(bar, "FillEndColor", bar.fillEndColor) ??
    context.effectiveProperties.resolve(bar, "PatternColor", bar.patternColor)) ?? hmiColorFromArgb(255, 0, 0, 0);
  const sigma = getStaticValue(context.effectiveProperties.resolve(bar, "GradientSigmaBlend", bar.gradientSigmaBlend)) ?? false;
  appendAttribute(html, "data-hmi-bar-gradient-sigma", sigma ? "true" : "false");
  // Static/tag-fallback palettes. Round each operation as single precision,
  // matching C#; native input channels are premultiplied before palette rounding.
  const f = Math.fround;
  const round = (value: number): number => Math.floor(f(value + 0.5));
  const ramps = [16, 64, 256].map(count => Array.from({length: count + 1}, (_, index) => {
    const factor = sigma ? nativeBarSigmaRampFactors[index * 256 / count]! : f(index / count);
    const inverse = f(1 - factor);
    const mix = (a: number, alpha: number, b: number, beta: number): number =>
      round(f(f(f(a * alpha / 255) * inverse) + f(f(b * beta / 255) * factor)));
    const alpha = round(f(f(start.alpha * inverse) + f(end.alpha * factor)));
    return ((alpha << 24) | (mix(start.red, start.alpha, end.red, end.alpha) << 16) |
      (mix(start.green, start.alpha, end.green, end.alpha) << 8) | mix(start.blue, start.alpha, end.blue, end.alpha)) >>> 0;
  }));
  appendAttribute(html, "data-hmi-bar-gradient-ramps", JSON.stringify(ramps));
}

function appendBarColorAttributes(html: string[], bar: HmiBar, context: HmiHtmlConvertContext): void {
  if (getStaticValue(context.effectiveProperties.resolve(bar, "TrackColor", bar.trackColor)) !== undefined ||
      getStaticValue(context.effectiveProperties.resolve(bar, "BackgroundColor", bar.backgroundColor)) !== undefined ||
      getColorGradient(bar) !== undefined)
    appendAttribute(html, "data-hmi-bar-track", "true");
  if (getStaticValue(context.effectiveProperties.resolve(bar, "FillStyle", bar.fillStyle)) === HmiBarFillStyle.Transparent ||
      context.effectiveProperties.resolve(bar, "FillColor", bar.fillColor) !== undefined ||
      getBarThresholdFillColor(bar, context) !== undefined ||
      context.effectiveProperties.resolve(bar, "ForegroundColor", bar.foregroundColor) !== undefined ||
      (getStaticValue(bar.enabled) === false && getStaticValue(bar.useDisabledForegroundColor) === true &&
       bar.disabledForegroundColor !== undefined))
    appendAttribute(html, "data-hmi-bar-fill", "true");
}

function getBarFillOverrideStyle(bar: HmiBar, context: HmiHtmlConvertContext, limitColor?: HmiColor): string {
  const hatch = getStaticValue(context.effectiveProperties.resolve(bar, "HatchStyle", bar.hatchStyle)) ?? -1;
  if (getStaticValue(context.effectiveProperties.resolve(bar, "FillStyle", bar.fillStyle)) === HmiBarFillStyle.Transparent ||
      isBarHatch(bar, context) && (!Number.isInteger(hatch) || hatch < 0 || hatch > 52))
    return "color: transparent !important;";
  const explicitColor = context.effectiveProperties.resolve(bar, "FillColor", bar.fillColor);
  if (explicitColor === undefined) return "";
  const disabledColor = getStaticValue(bar.enabled) !== true && getStaticValue(bar.useDisabledForegroundColor) === true
    ? context.effectiveProperties.resolve(bar, "DisabledForegroundColor", bar.disabledForegroundColor) : undefined;
  const color = getStaticValue(disabledColor) ?? limitColor ?? getStaticValue(getBarThresholdFillColor(bar, context) ?? explicitColor);
  return color === undefined ? "" : `color: ${colorToCss(color)} !important;`;
}

interface BarDirectionalLimit {
  value: number;
  isLower: boolean;
  color: HmiColor;
}

function crossedLimitDistance(limit: BarDirectionalLimit, process: number): number {
  return limit.isLower ? limit.value - process : process - limit.value;
}

function resolveBarLimitPaints(bar: HmiBar, value: number, origin: number, context: HmiHtmlConvertContext):
  { endpoint: number; color: HmiColor | undefined }[] {
  const limits: BarDirectionalLimit[] = [];
  for (const threshold of bar.thresholds) {
    if (threshold.color === undefined || threshold.limitSide === undefined || !isBarThresholdMonitored(threshold, context))
      continue;
    const limit = resolveBarThresholdNumber(bar, threshold, context);
    if (limit === undefined || !Number.isFinite(limit)) continue;
    const color = resolveTagSnapshotValue(threshold.color, context, tryConvertFaceplateColorValue) ?? hmiColorFromArgb(0, 0, 0, 0);
    limits.push({ value: limit, isLower: threshold.limitSide === HmiThresholdLimitSide.Lower, color });
  }
  // The native list is sorted by the converted limit and retains insertion order for ties.
  limits.sort((left, right) => left.value - right.value);
  const process = resolveBarFlag(bar.selectThresholdColorFromClampedValue, context) ? value : resolveBarNumber(bar.value, context) ?? 0;
  let selected = -1;
  let nearest = Number.MAX_VALUE;
  for (const [index, limit] of limits.entries()) {
    const distance = crossedLimitDistance(limit, process);
    if (distance > 0 && distance < nearest) {
      nearest = distance;
      selected = index;
    }
  }
  const paints: { endpoint: number; color: HmiColor | undefined }[] = [{ endpoint: value, color: limits[selected]?.color }];
  if (limits.length === 0 || !resolveBarFlag(bar.segmentThresholdColors, context)) return paints;

  const step = value > origin ? -1 : 1;
  let first = Math.max(selected, 0);
  const firstLimit = limits[first]!;
  let previousLimit = firstLimit.value;
  let visitedLimit = previousLimit;
  if (firstLimit.isLower === (step < 0)) first += step;
  // Each repaint covers the origin through the previous crossed limit.
  for (let index = first; index >= 0 && index < limits.length && (origin - visitedLimit) * step > 0; index += step) {
    const limit = limits[index]!;
    if (crossedLimitDistance(limit, value) > 0) {
      paints.push({ endpoint: previousLimit, color: limit.color });
      previousLimit = limit.value;
    }
    visitedLimit = limit.value;
  }
  if (paints.length > 1 && (origin - previousLimit) * step > 0)
    paints.push({ endpoint: previousLimit, color: undefined });
  return paints;
}

function getBarThresholdFillColor(bar: HmiBar, context: HmiHtmlConvertContext): HmiProperty<HmiColor> | undefined {
  const value = resolveBarNumber(bar.value, context);
  if (!resolveBarFlag(bar.useThresholdFillColors, context) || value === undefined || !Number.isFinite(value))
    return undefined;
  const thresholds = bar.thresholds.filter(threshold =>
    threshold.color !== undefined && isBarThresholdMonitored(threshold, context))
    .sort((left, right) => (resolveBarThresholdNumber(bar, left, context) ?? NaN) - (resolveBarThresholdNumber(bar, right, context) ?? NaN));
  for (const threshold of thresholds) {
    const limit = resolveBarThresholdNumber(bar, threshold, context);
    if (limit !== undefined && Number.isFinite(limit) && value < limit) {
      const color = tryResolveTagSnapshotValue(threshold.color, context, tryConvertFaceplateColorValue);
      return color === undefined ? threshold.color : staticProperty(color);
    }
  }
  return undefined;
}

function isBarThresholdMonitored(threshold: HmiThreshold, context: HmiHtmlConvertContext): boolean {
  return threshold.value !== undefined && resolveBarFlag(threshold.enabled, context, true);
}

function resolveBarThresholdNumber(bar: HmiBar, threshold: HmiThreshold, context: HmiHtmlConvertContext): number | undefined {
  const value = resolveBarNumber(threshold.value, context);
  return value !== undefined && resolveBarFlag(threshold.valueIsPercentOfMaximum, context)
    ? value * ((resolveBarNumber(bar.endValue, context) ?? 0) / 100) : value;
}

interface BarRangeIndicators {
  rawValue: number;
  below: number | undefined;
  above: number | undefined;
}

function resolveBarRangeIndicators(bar: HmiBar, context: HmiHtmlConvertContext): BarRangeIndicators {
  const lowerLimit = bar.showScaleRangeIndicators ? bar.beginValue : bar.underflowLimit;
  const upperLimit = bar.showScaleRangeIndicators ? bar.endValue : bar.overflowLimit;
  if (lowerLimit === undefined && upperLimit === undefined)
    return { rawValue: 0, below: undefined, above: undefined };
  const rawValue = resolveBarNumber(bar.value, context);
  if (rawValue === undefined || !Number.isFinite(rawValue))
    return { rawValue: 0, below: undefined, above: undefined };
  const lower = resolveBarNumber(lowerLimit, context);
  const upper = resolveBarNumber(upperLimit, context);
  return {
    rawValue,
    below: lower !== undefined && Number.isFinite(lower) && rawValue < lower ? lower : undefined,
    above: upper !== undefined && Number.isFinite(upper) && rawValue > upper ? upper : undefined,
  };
}

function appendBarRangeIndicatorStrip(html: string[], bar: HmiBar, direction: HmiFillDirection, vertical: boolean,
  scaleAfter: boolean, indicators: BarRangeIndicators, context: HmiHtmlConvertContext): void {
  const { rawValue, below, above } = indicators;
  const side = vertical ? (scaleAfter ? "Right" : "Left") : (scaleAfter ? "Bottom" : "Top");
  const indicatorColor = resolveTagSnapshotValue(bar.scaleRangeIndicatorColor, context, tryConvertFaceplateColorValue);
  const color = indicatorColor === undefined ? "#000000" : colorToCss(indicatorColor);
  html.push("<div");
  appendAttribute(html, "data-hmi-bar-range-indicator-strip", side);
  appendAttribute(html, "style", "position: relative; flex: 0 1 8px; min-width: 0; min-height: 0; overflow: hidden;");
  html.push(">");
  if (below !== undefined)
    appendBarOutOfRangeArrow(html, direction, true, rawValue, below, color, 8, vertical);
  if (above !== undefined)
    appendBarOutOfRangeArrow(html, direction, false, rawValue, above, color, 8, vertical);
  html.push("</div>");
}

function appendBarOutOfRangeArrow(html: string[], direction: HmiFillDirection, below: boolean, rawValue: number,
  limit: number, color: string, size: number, useNumericVerticalDirection = false): void {
  const edge = !below ? direction
    : direction === HmiFillDirection.Up ? HmiFillDirection.Down
    : direction === HmiFillDirection.Down ? HmiFillDirection.Up
    : direction === HmiFillDirection.Left ? HmiFillDirection.Right : HmiFillDirection.Left;
  const center = `calc(50% - ${size / 2}px)`;
  const position = edge === HmiFillDirection.Up ? `top: 0; left: ${center};`
    : edge === HmiFillDirection.Down ? `bottom: 0; left: ${center};`
    : edge === HmiFillDirection.Left ? `left: 0; top: ${center};` : `right: 0; top: ${center};`;
  // Classic vertical arrows point down for underflow and up for overflow even on a descending scale.
  const arrowDirection = useNumericVerticalDirection ? (below ? HmiFillDirection.Down : HmiFillDirection.Up) : edge;
  const points = arrowDirection === HmiFillDirection.Up ? "6,0 0,12 12,12"
    : arrowDirection === HmiFillDirection.Down ? "6,12 0,0 12,0"
    : arrowDirection === HmiFillDirection.Left ? "0,6 12,0 12,12" : "12,6 0,0 0,12";
  html.push("<svg");
  appendAttribute(html, "xmlns", "http://www.w3.org/2000/svg");
  appendAttribute(html, "data-hmi-bar-out-of-range", below ? "Below" : "Above");
  appendAttribute(html, "data-raw-value", toCss(rawValue));
  appendAttribute(html, "data-limit-value", toCss(limit));
  appendAttribute(html, "role", "img");
  appendAttribute(html, "aria-label", below ? "Below lower limit" : "Above upper limit");
  appendAttribute(html, "viewBox", "0 0 12 12");
  appendAttribute(html, "style", `position: absolute; pointer-events: none; z-index: 2; width: ${size}px; height: ${size}px; ${position}`);
  html.push("><polygon");
  appendAttribute(html, "fill", color);
  appendAttribute(html, "points", points);
  html.push("></polygon></svg>");
}

function appendBarThresholds(
  html: string[],
  bar: HmiBar,
  minimum: number,
  maximum: number,
  direction: HmiFillDirection,
  context: HmiHtmlConvertContext,
  markerSide?: HmiTickDirection,
): void {
  if (!resolveBarFlag(bar.showLimitRanges, context, true)) return;
  const percentageMode = getStaticValue(bar.thresholdValueMode) === HmiThresholdValueMode.Percentage;
  for (let index = 0; index < bar.thresholds.length; index++) {
    const threshold = bar.thresholds[index]!;
    const thresholdValue = resolveBarThresholdNumber(bar, threshold, context);
    if (thresholdValue === undefined || !isBarThresholdMonitored(threshold, context))
      continue;
    let percentage = percentageMode && threshold.valueIsPercentOfMaximum === undefined
      ? thresholdValue
      : getScaleRatio(bar, minimum, maximum, thresholdValue, context) * 100;
    percentage = Math.max(0, Math.min(100, percentage));
    const position = markerSide !== undefined ? getBarThresholdArrowStyle(direction, markerSide, percentage)
      : direction === HmiFillDirection.Up
      ? `left: 0; right: 0; bottom: ${toCss(percentage)}%; height: 2px;`
      : direction === HmiFillDirection.Down
        ? `left: 0; right: 0; top: ${toCss(percentage)}%; height: 2px;`
        : direction === HmiFillDirection.Left
          ? `top: 0; bottom: 0; right: ${toCss(percentage)}%; width: 2px;`
          : `top: 0; bottom: 0; left: ${toCss(percentage)}%; width: 2px;`;
    const color = resolveTagSnapshotValue(threshold.color, context, tryConvertFaceplateColorValue);
    html.push("<span");
    appendAttribute(html, "data-hmi-bar-threshold", (threshold.index ?? index).toString());
    appendAttribute(html, "data-threshold-value", toCss(thresholdValue));
    appendAttribute(html, "style",
      `position: absolute; pointer-events: none; z-index: 1; background-color: ${color === undefined ? "currentColor" : colorToCss(color)}; ${position}`);
    html.push("></span>");
  }
}

function getBarThresholdArrowStyle(direction: HmiFillDirection, side: HmiTickDirection, percentage: number): string {
  const coordinate = toCss(percentage);
  const position = direction === HmiFillDirection.Up ? `bottom: ${coordinate}%; transform: translateY(50%);`
    : direction === HmiFillDirection.Down ? `top: ${coordinate}%; transform: translateY(-50%);`
    : direction === HmiFillDirection.Left ? `right: ${coordinate}%; transform: translateX(50%);`
    : `left: ${coordinate}%; transform: translateX(-50%);`;
  const [size, points] = side === HmiTickDirection.Left ? ["left: 0; width: 100%; height: 10px;", "0 0, 100% 50%, 0 100%"]
    : side === HmiTickDirection.Right ? ["left: 0; width: 100%; height: 10px;", "100% 0, 0 50%, 100% 100%"]
    : side === HmiTickDirection.Up ? ["top: 0; width: 10px; height: 100%;", "0 0, 50% 100%, 100% 0"]
    : ["top: 0; width: 10px; height: 100%;", "0 100%, 50% 0, 100% 100%"];
  return `${position} ${size} clip-path: polygon(${points});`;
}

function appendScaleMarks(
  html: string[],
  bar: HmiScaleWidgetBase,
  minimum: number,
  maximum: number,
  direction: HmiFillDirection,
  vertical: boolean,
  afterBar: boolean,
  standalone: boolean,
  context: HmiHtmlConvertContext,
): void {
  const sections = getStaticValue(bar.divisionCount) ?? 0;
  let tickCount = sections > 0 ? Math.min(100, sections) + 1 : 2;
  const interval = getStaticValue(bar.majorTickInterval) ?? 0;
  const scaleMode = resolveStaticValue(bar.scaleMode, context, tryConvertFaceplateInt32Value) ?? 0;
  const explicitInterval = scaleMode === 0 && Number.isFinite(interval) && interval > 0 && maximum > minimum
    && (maximum - minimum) / interval <= 10000;
  const positionedTicks = explicitInterval || getBarOriginPosition(bar, minimum, maximum, context) !== undefined || usesNonlinearBarMapping(bar, minimum, maximum, context);
  if (explicitInterval)
    tickCount = Math.floor((maximum - minimum) / interval + 1e-10) + 1;
  const ratios = Array.from({ length: tickCount }, (_, index) => explicitInterval
    ? Math.min(1, index * interval / (maximum - minimum))
    : index / (tickCount - 1));
  if (direction === HmiFillDirection.Up || direction === HmiFillDirection.Left)
    ratios.reverse();
  const configuredDecimalPlaces = getStaticValue(bar.tickLabelDecimalPlaces);
  const decimalPlaces = configuredDecimalPlaces === undefined
    ? undefined
    : Math.max(0, Math.min(20, configuredDecimalPlaces));
  const engineeringUnit = getStaticValue(bar.engineeringUnit);
  const reverse = direction === HmiFillDirection.Up || direction === HmiFillDirection.Left;
  const labelInterval = Math.max(1, getStaticValue(bar.tickLabelInterval) ?? 1);
  const showLabels = getStaticValue(bar.showTickLabels) !== false;
  const exponentialFormat = getStaticValue(bar.tickLabelExponentialFormat) === true;
  let style = vertical
    ? "display: flex; flex-direction: column; justify-content: space-between; height: 100%;"
    : "display: flex; justify-content: space-between; width: 100%;";
  const labelColor = getStaticValue(bar.labelColor ?? bar.scaleForegroundColor);
  if (labelColor !== undefined)
    style += ` color: ${colorToCss(labelColor)};`;
  const scaleBackgroundColor = getStaticValue(bar.scaleBackgroundColor);
  if (scaleBackgroundColor !== undefined)
    style += ` background-color: ${colorToCss(scaleBackgroundColor)};`;
  style += getBarScaleFontStyle(bar);

  const tickLength = Math.max(0, getStaticValue(bar.majorTickLength) ?? 6);
  const tickWidth = getStaticValue(bar.majorTicksBold) === true ? 2 : 1;
  const edge = vertical ? (afterBar ? "left" : "right") : (afterBar ? "top" : "bottom");
  style += ` position: relative; box-sizing: border-box; padding-${edge}: ${tickLength + 2}px;`;
  if (!vertical)
    style += ` min-height: ${tickLength + 2}px;`;
  if (positionedTicks)
    style += vertical ? ` min-width: calc(${tickLength + 2}px + 12ch);`
      : ` min-height: calc(${tickLength + 2}px + 1.2em);`;

  html.push("<div");
  appendAttribute(html, standalone ? "data-hmi-scale-labels" : "data-hmi-bar-scale", "true");
  appendAttribute(html, "style", style);
  html.push(">");
  for (let index = 0; index < tickCount; index++) {
    const ratio = ratios[index]!;
    const tick = minimum + ((maximum - minimum) * ratio);
    const label = exponentialFormat
      ? formatScaleLabel(tick, decimalPlaces ?? 2, true)
      : decimalPlaces === undefined ? toCss(tick) : formatScaleLabel(tick, decimalPlaces, false);
    html.push("<span");
    if (positionedTicks) {
      const scaleRatio = getScaleTickRatio(bar, minimum, maximum, ratio, context);
      const position = reverse ? 1 - scaleRatio : scaleRatio;
      const translation = position === 0 ? 0 : position === 1 ? -100 : -50;
      appendAttribute(html, "style", vertical
        ? `position: absolute; top: ${toCss(position * 100)}%; ${edge}: ${tickLength + 2}px; transform: translateY(${translation}%); white-space: nowrap;`
        : `position: absolute; left: ${toCss(position * 100)}%; ${edge}: ${tickLength + 2}px; transform: translateX(${translation}%); white-space: nowrap;`);
    }
    html.push(">");
    const tickIndex = reverse ? tickCount - 1 - index : index;
    if (showLabels && tickIndex % labelInterval === 0) {
      html.push(label);
      if (engineeringUnit?.trim())
        html.push("&nbsp;", escapeHtml(engineeringUnit));
    }
    html.push("</span>");
  }
  html.push('<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true"');
  appendAttribute(html, standalone ? "data-hmi-scale-ticks" : "data-hmi-bar-ticks", "true");
  appendAttribute(html, "style", `position: absolute; pointer-events: none; overflow: visible; ${edge}: 0; ` +
    (vertical ? `top: 0; width: ${tickLength}px; height: 100%;` : `left: 0; width: 100%; height: ${tickLength}px;`));
  const tickColor = getStaticValue(bar.tickColor ?? bar.scaleForegroundColor);
  appendAttribute(html, "stroke", tickColor === undefined ? "currentColor" : colorToCss(tickColor));
  appendAttribute(html, "stroke-width", tickWidth.toString());
  html.push(">");
  for (let index = 0; index < tickCount; index++) {
    const scaleRatio = getScaleTickRatio(bar, minimum, maximum, ratios[index]!, context);
    const percentage = toCss(100 * (reverse ? 1 - scaleRatio : scaleRatio));
    html.push(vertical
      ? `<line x1="0" x2="${tickLength}" y1="${percentage}%" y2="${percentage}%"></line>`
      : `<line y1="0" y2="${tickLength}" x1="${percentage}%" x2="${percentage}%"></line>`);
  }
  const subdivisions = Math.max(0, Math.min(100, getStaticValue(bar.subDivisionCount) ?? 0));
  const majorOnly = getStaticValue(bar.majorTicksOnly) === true;
  if (!majorOnly && subdivisions > 1) {
    const shortStart = toCss(afterBar ? 0 : tickLength / 2);
    const shortEnd = toCss(afterBar ? tickLength / 2 : tickLength);
    for (let index = 0; index < tickCount - 1; index++) {
      for (let subdivision = 1; subdivision < subdivisions; subdivision++) {
        const ratio = ratios[index]! + (ratios[index + 1]! - ratios[index]!) * subdivision / subdivisions;
        const scaleRatio = getScaleTickRatio(bar, minimum, maximum, ratio, context);
        const percentage = toCss(100 * (reverse ? 1 - scaleRatio : scaleRatio));
        html.push(vertical
          ? `<line data-hmi-minor-tick="true" stroke-width="1" x1="${shortStart}" x2="${shortEnd}" y1="${percentage}%" y2="${percentage}%"></line>`
          : `<line data-hmi-minor-tick="true" stroke-width="1" y1="${shortStart}" y2="${shortEnd}" x1="${percentage}%" x2="${percentage}%"></line>`);
      }
    }
  }
  html.push("</svg>");
  html.push("</div>");
}

function getBarScaleFontStyle(bar: HmiScaleWidgetBase): string {
  const font = bar.labelFont;
  if (font === undefined)
    return "";
  let style = "";
  const name = getStaticValue(font.name);
  if (name !== undefined)
    style += ` font-family: ${name};`;
  const size = getStaticValue(font.size);
  if (size !== undefined)
    style += ` font-size: ${toCss(size)}px;`;
  const weight = getStaticValue(font.weight);
  if (weight !== undefined && weight > 0)
    style += ` font-weight: ${weight};`;
  else if (getStaticValue(font.bold) === true)
    style += " font-weight: bold;";
  if (getStaticValue(font.italic) === true)
    style += " font-style: italic;";
  const decorations = [];
  if (getStaticValue(font.underline) === true) decorations.push("underline");
  if (getStaticValue(font.strikethrough) === true) decorations.push("line-through");
  if (decorations.length > 0) style += ` text-decoration: ${decorations.join(" ")};`;
  return style;
}

function getBarDirectionStyle(direction: HmiFillDirection): string {
  switch (direction) {
    case HmiFillDirection.Up:
      return "writing-mode: vertical-lr; direction: rtl;";
    case HmiFillDirection.Down:
      return "writing-mode: vertical-lr; direction: ltr;";
    case HmiFillDirection.Left:
      return "direction: rtl;";
    default:
      return "direction: ltr;";
  }
}

function appendSlider(html: string[], slider: HmiSlider, context: HmiHtmlConvertContext): void {
  const [minimum, maximum] = resolveScaleRange(slider, context);
  const value = resolveScaleValue(slider, minimum, maximum, context);
  const orientation = getStaticValue(slider.orientation);
  const direction = orientation === undefined || orientation < 0 || orientation > 3
    ? HmiFillDirection.Right
    : orientation as HmiFillDirection;
  const thumbColor = getStaticValue(slider.thumbBackgroundColor);
  const thumbForeground = getStaticValue(slider.thumbForegroundColor);
  const sliderStyle = getBarDirectionStyle(direction) +
    (thumbColor === undefined ? "" : `--hmi-slider-thumb-background: ${colorToCss(thumbColor)};`) +
    (thumbForeground === undefined ? "" : `--hmi-slider-thumb-foreground: ${colorToCss(thumbForeground)};`) +
    getSliderTrackStyle(slider, direction);
  html.push("<input");
  appendCommonAttributes(html, slider, context, true, sliderStyle);
  appendAttribute(html, "data-hmi-slider", "true");
  const thumbProperty = context.effectiveProperties.resolve<boolean>(slider, "ShowThumb", slider.showThumb);
  const showThumb = resolveStaticValue(thumbProperty, context, tryConvertFaceplateBooleanValue);
  if (showThumb !== undefined)
    appendAttribute(html, "data-show-thumb", showThumb ? "true" : "false");
  if (showThumb === false || slider.thumbBackgroundColor !== undefined || slider.thumbForegroundColor !== undefined)
    appendAttribute(html, "data-hmi-slider-custom-thumb", "true");
  appendAttribute(html, "data-orientation", HmiFillDirection[direction]);
  const stepSize = getStaticValue(slider.stepSize);
  if (stepSize !== undefined)
    appendAttribute(html, "data-small-change", stepSize.toString());
  appendAttribute(html, "type", "range");
  appendAttribute(html, "min", toCss(minimum));
  appendAttribute(html, "max", toCss(maximum));
  appendAttribute(html, "value", toCss(value));
  const interactive = context.references.runtimeModels && slider.sourceFormat === "WinCC Classic PDL" &&
    slider.events.some(event => event.eventName === "ProcessChanged") && isPreviewEnabled(slider,context);
  if (interactive && slider.sourceProperties["WinCC.Slider.ContinuousChange"] === "true")
    appendAttribute(html, "data-hmi-continuous", "true");
  // SmallChange controls keyboard increments, not the mouse resolution.
  appendAttribute(html, "step", interactive && Number.isInteger(minimum) && Number.isInteger(maximum) ? "1" : "any");
  if (!interactive) appendAttribute(html, "disabled", "disabled");
  html.push(">");
}

function getSliderTrackStyle(slider: HmiSlider, direction: HmiFillDirection): string {
  let high = getStaticValue(slider.trackHighBackgroundColor);
  let low = getStaticValue(slider.trackLowBackgroundColor);
  let highStop = getStaticValue(slider.highStopColor);
  let lowStop = getStaticValue(slider.lowStopColor);
  if (high === undefined && low === undefined && highStop === undefined && lowStop === undefined)
    return "";
  high ??= low;
  low ??= high;
  const gradientDirection = direction === HmiFillDirection.Up
    ? "to bottom"
    : direction === HmiFillDirection.Down
      ? "to top"
      : direction === HmiFillDirection.Left
        ? "to right"
        : "to left";
  if (highStop !== undefined || lowStop !== undefined) {
    highStop ??= high ?? lowStop;
    lowStop ??= low ?? highStop;
    const highBackground = high === undefined ? "transparent" : colorToCss(high);
    const lowBackground = low === undefined ? "transparent" : colorToCss(low);
    return `--hmi-slider-track-background: linear-gradient(${gradientDirection}, ` +
      `${colorToCss(highStop!)} 0 4px, ${highBackground} 4px, ` +
      `${lowBackground} calc(100% - 4px), ${colorToCss(lowStop!)} calc(100% - 4px) 100%);`;
  }
  return `--hmi-slider-track-background: linear-gradient(${gradientDirection}, ${colorToCss(high!)}, ${colorToCss(low!)});`;
}

function appendScale(html: string[], scale: HmiScale, context: HmiHtmlConvertContext): void {
  const [minimum, maximum] = resolveScaleRange(scale, context);
  const tickDirection = getStaticValue(scale.tickDirection) ?? HmiTickDirection.Down;
  const vertical = tickDirection === HmiTickDirection.Left || tickDirection === HmiTickDirection.Right;
  html.push("<div");
  appendCommonAttributes(
    html,
    scale,
    context,
    true,
    "display: flex; align-items: stretch; overflow: hidden;",
  );
  appendAttribute(html, "data-hmi-scale", "true");
  appendAttribute(html, "data-tick-direction", tickDirection);
  html.push(">");
  if (getStaticValue(scale.showScale) !== false)
    appendScaleMarks(html, scale, minimum, maximum, vertical ? HmiFillDirection.Up : HmiFillDirection.Right,
      vertical, tickDirection === HmiTickDirection.Down || tickDirection === HmiTickDirection.Right, true, context);
  html.push("</div>");
}

function appendDateTimeField(html: string[], field: HmiDateTimeField, context: HmiHtmlConvertContext): void {
  const value = resolveStaticValue(field.text, context, tryConvertFaceplateTextValue);
  html.push("<div");
  appendCommonAttributes(html, field, context, true,
    "display: flex; overflow: hidden;white-space: nowrap;justify-content: " +
    horizontalAlignmentToFlexCss(getStaticValue(field.horizontalAlignment) ?? HmiHorizontalAlignment.Left) +
    ";align-items: " + verticalAlignmentToCss(getStaticValue(field.verticalAlignment) ?? HmiVerticalAlignment.Center) + ";");
  appendAttribute(html, "data-show-date", resolvePropertyPreview(field.showDate));
  appendAttribute(html, "data-show-time", resolvePropertyPreview(field.showTime));
  appendAttribute(html, "data-output-format", resolvePropertyPreview(field.outputFormat));
  appendAttribute(html, "data-format-pattern", resolvePropertyPreview(field.formatPattern));
  appendAttribute(html, "data-date-time-value-state", value === undefined ? "missing" : "present");
  const hidden = getStaticValue(field.showDate) === false && getStaticValue(field.showTime) === false;
  if (!hidden && value === undefined) appendAttribute(html, "aria-label", "Date/time value not loaded");
  const placeholder = [getStaticValue(field.showDate) !== false ? "--.--.----" : "",
    getStaticValue(field.showTime) !== false ? "--:--:--" : ""].filter(Boolean).join(" ");
  html.push(">", hidden ? "" : escapeHtml(value?.getText(context.options.cultureLcid) ?? placeholder), "</div>");
}

function appendClock(html: string[], clock: HmiClock, context: HmiHtmlConvertContext): void {
  if (getStaticValue(clock.analog) === true) {
    appendAnalogClockPreview(html, clock, context);
    return;
  }
  const showDate = getStaticValue(clock.showDate) === true;
  const showTime = clock.showTime === undefined || getStaticValue(clock.showTime) === true;
  const showHours = clock.showHours === undefined || getStaticValue(clock.showHours) === true;
  const showMinutes = clock.showMinutes === undefined || getStaticValue(clock.showMinutes) === true;
  const showSeconds = getStaticValue(clock.showSeconds) === true;
  const parts: string[] = [];
  if (showDate)
    parts.push("2000-01-01");
  if (showTime) {
    const timeParts: string[] = [];
    if (showHours)
      timeParts.push("12");
    if (showMinutes)
      timeParts.push("34");
    if (showSeconds)
      timeParts.push("56");
    if (timeParts.length > 0)
      parts.push(timeParts.join(":"));
  }

  html.push("<time");
  appendCommonAttributes(
    html,
    clock,
    context,
    true,
    "display: flex; align-items: center; justify-content: center; overflow: hidden;" + clockBackgroundOverride(clock),
  );
  appendAttribute(html, "datetime", "2000-01-01T12:34:56");
  appendAttribute(html, "data-clock-parts", [
    showDate ? "D" : "", showTime && showHours ? "H" : "",
    showTime && showMinutes ? "M" : "", showTime && showSeconds ? "S" : "",
  ].join(""));
  appendAttribute(html, "data-format", getStaticValue(clock.format));
  appendAttribute(html, "data-time-zone", getStaticValue(clock.timeZone));
  appendBooleanAttribute(html, "data-analog", getStaticValue(clock.analog) === true);
  appendNativeClockAppearance(html, clock, context);
  if(clock.backgroundStyle!==undefined)appendAttribute(html,"data-clock-background-style",String(getStaticValue(clock.backgroundStyle)??0));
  html.push(`>${parts.length === 0 ? "Clock" : parts.join(" ")}</time>`);
}

function appendNativeClockAppearance(html: string[], clock: HmiClock, context: HmiHtmlConvertContext): void {
  if (clock.dialMode !== undefined) appendAttribute(html, "data-clock-dial-mode", String(getStaticValue(clock.dialMode) ?? 0));
  if (clock.dialLabelColor !== undefined) appendAttribute(html, "data-clock-dial-label-color", colorToCss(getStaticValue(clock.dialLabelColor) ?? hmiColorFromArgb(0,0,0,0)));
  if (clock.dialLabelFont !== undefined) {
    const fontStyle: string[] = []; appendFont(fontStyle, clock.dialLabelFont, false);
    appendAttribute(html, "data-clock-dial-label-font", fontStyle.join(""));
  }
  if (clock.dialColor !== undefined) appendAttribute(html, "data-clock-dial-color", colorToCss(getStaticValue(clock.dialColor) ?? hmiColorFromArgb(0,0,0,0)));
  if (clock.needleColor !== undefined) appendAttribute(html, "data-clock-needle-color", colorToCss(getStaticValue(clock.needleColor) ?? hmiColorFromArgb(0,0,0,0)));
  if (clock.needleBorderColor !== undefined) appendAttribute(html, "data-clock-needle-border-color", colorToCss(getStaticValue(clock.needleBorderColor) ?? hmiColorFromArgb(0,0,0,0)));
  if (clock.hourNeedleHeight !== undefined) appendAttribute(html, "data-clock-hour-needle-height", String(getStaticValue(clock.hourNeedleHeight)));
  if (clock.hourNeedleWidth !== undefined) appendAttribute(html, "data-clock-hour-needle-width", String(getStaticValue(clock.hourNeedleWidth)));
  if (clock.minuteNeedleHeight !== undefined) appendAttribute(html, "data-clock-minute-needle-height", String(getStaticValue(clock.minuteNeedleHeight)));
  if (clock.minuteNeedleWidth !== undefined) appendAttribute(html, "data-clock-minute-needle-width", String(getStaticValue(clock.minuteNeedleWidth)));
  if (clock.secondNeedleHeight !== undefined) appendAttribute(html, "data-clock-second-needle-height", String(getStaticValue(clock.secondNeedleHeight)));
  if (clock.secondNeedleWidth !== undefined) appendAttribute(html, "data-clock-second-needle-width", String(getStaticValue(clock.secondNeedleWidth)));
  if (clock.tickDistance !== undefined) appendAttribute(html, "data-clock-tick-distance", String(getStaticValue(clock.tickDistance)));
  if (clock.needleFillStyle !== undefined) appendAttribute(html, "data-clock-needle-fill-style", String(getStaticValue(clock.needleFillStyle)));
  if (clock.tickStyle !== undefined) appendAttribute(html, "data-clock-tick-style", String(getStaticValue(clock.tickStyle)));
  if (clock.nativeBackFillStyle !== undefined) appendAttribute(html, "data-clock-native-back-fill-style", String(getStaticValue(clock.nativeBackFillStyle)));
  if (clock.nativeCornerRadius !== undefined) appendAttribute(html, "data-clock-native-corner-radius", String(getStaticValue(clock.nativeCornerRadius)));
  if (clock.nativeEdgeStyle !== undefined) appendAttribute(html, "data-clock-native-edge-style", String(getStaticValue(clock.nativeEdgeStyle)));
  if (clock.fontReferenceDeviceSize !== undefined) appendAttribute(html, "data-clock-font-reference-device-size", String(getStaticValue(clock.fontReferenceDeviceSize)));
}

// Fixed sample matches the digital renderer: not a live clock.
function appendAnalogClockPreview(html: string[], clock: HmiClock, context: HmiHtmlConvertContext): void {
  const foreground = clock.foregroundColor === undefined ? "#000000" : colorToCss(getStaticValue(clock.foregroundColor) ?? hmiColorFromArgb(0,0,0,0));
  const ticks = clock.ticksColor === undefined ? foreground : colorToCss(getStaticValue(clock.ticksColor) ?? hmiColorFromArgb(0,0,0,0));
  let fill = clock.handFillColor === undefined ? foreground : colorToCss(getStaticValue(clock.handFillColor) ?? hmiColorFromArgb(0,0,0,0));
  if (getStaticValue(clock.outlinedHands) === true) fill = "none";
  html.push("<time");
  appendCommonAttributes(html,clock,context,true,"display: flex; flex-direction: column; align-items: center; justify-content: center; overflow: hidden;"+clockBackgroundOverride(clock));
  appendAttribute(html,"datetime","2000-01-01T12:34:56");
  appendAttribute(html,"data-format",getStaticValue(clock.format));
  appendAttribute(html,"data-time-zone",getStaticValue(clock.timeZone));
  appendBooleanAttribute(html,"data-analog",true);
  appendAttribute(html,"data-clock-preview","static");
  appendNativeClockAppearance(html, clock, context);
  if(clock.backgroundStyle!==undefined)appendAttribute(html,"data-clock-background-style",String(getStaticValue(clock.backgroundStyle)??0));
  html.push('><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Analog clock preview: 12:34:56" style="width: 100%; height: 100%; min-height: 0; flex: 1;">');
  if(clock.backgroundStyle===undefined||getStaticValue(clock.backgroundStyle)===1||
    (clock.dialColor!==undefined&&getStaticValue(clock.backgroundStyle)!==2)){
    html.push('<circle data-clock-dial="true" cx="50" cy="50" r="48"');
    appendAttribute(html,"fill",clock.dialColor!==undefined?colorToCss(getStaticValue(clock.dialColor)??hmiColorFromArgb(0,0,0,0)):clock.backgroundStyle===undefined?"none":clock.backgroundColor===undefined?"#FFFFFF":colorToCss(getStaticValue(clock.backgroundColor)??hmiColorFromArgb(0,0,0,0)));
    appendAttribute(html,"stroke",clock.backgroundStyle===undefined?foreground:"#808080");html.push(' stroke-width="1"/>');
  }
  const dialMode = clock.dialMode === undefined ? undefined : getStaticValue(clock.dialMode) ?? 0;
  if (dialMode === 1) {
    const labelStyle = ["font-size: 10px;"];
    if (clock.dialLabelFont !== undefined) appendFont(labelStyle, clock.dialLabelFont, false);
    html.push('<g data-clock-labels="true"');
    appendAttribute(html, "style", labelStyle.join(""));
    appendAttribute(html, "fill", clock.dialLabelColor === undefined ? foreground : colorToCss(getStaticValue(clock.dialLabelColor) ?? hmiColorFromArgb(0,0,0,0)));
    html.push(">");
    for (let label = 1; label <= 12; label++) {
      const angle = label * Math.PI / 6;
      html.push("<text"); appendAttribute(html, "data-clock-label", String(label));
      appendSvgAttribute(html, "x", 50 + 38 * Math.sin(angle));
      appendSvgAttribute(html, "y", 50 - 38 * Math.cos(angle));
      html.push(' text-anchor="middle" dominant-baseline="middle">', String(label), "</text>");
    }
    html.push("</g>");
  }
  if (dialMode !== 0 && dialMode !== 1 && (clock.showTicks === undefined || getStaticValue(clock.showTicks) === true)) {
    const tickRadius=clockPercent(clock.secondHandLengthPercent,80)*48/100;
    for(let i=0;i<60;i++) {
      html.push(`<circle data-clock-tick="${i}"`);
      appendSvgAttribute(html,"cx",50);appendSvgAttribute(html,"cy",50-tickRadius);
      appendSvgAttribute(html,"r",i%5===0?2:.75);
      appendAttribute(html,"transform",`rotate(${i*6} 50 50)`);
      appendAttribute(html,"fill",ticks);html.push("/>");
    }
  }
  if (clock.showTime === undefined || getStaticValue(clock.showTime) === true) {
    if (clock.showHours === undefined || getStaticValue(clock.showHours) === true)
      appendClockHand(html,"hour",17,clockPercent(clock.hourHandLengthPercent,50),clockPercent(clock.hourHandHalfWidthPercent,10),foreground,fill);
    if (clock.showMinutes === undefined || getStaticValue(clock.showMinutes) === true)
      appendClockHand(html,"minute",204,clockPercent(clock.minuteHandLengthPercent,70),clockPercent(clock.minuteHandHalfWidthPercent,8),foreground,fill);
    if (getStaticValue(clock.showSeconds) === true)
      appendClockHand(html,"second",336,clockPercent(clock.secondHandLengthPercent,80),clockPercent(clock.secondHandHalfWidthPercent,2),foreground,fill);
    html.push('<circle data-clock-hub="true" cx="50" cy="50" r="2"');appendAttribute(html,"fill",foreground);html.push("/>");
  }
  html.push("</svg>");
  if (getStaticValue(clock.showDate) === true)html.push('<span data-clock-date="true">2000-01-01</span>');
  html.push("</time>");
}
function clockPercent(property: HmiProperty<number>|undefined, fallback: number): number {
  const value=property===undefined?fallback:getStaticValue(property)??0;
  return Number.isFinite(value)?Math.max(0,Math.min(100,value)):fallback;
}
function clockBackgroundOverride(clock: HmiClock): string {
  const mode=getStaticValue(clock.backgroundStyle);
  return clock.backgroundStyle!==undefined&&(mode===1||mode===2)?" background: transparent;":"";
}
function appendClockHand(html: string[],name: string,angle: number,lengthPercent: number,widthPercent: number,stroke: string,fill: string): void {
  if(lengthPercent<=0||widthPercent<=0)return;
  const length=48*lengthPercent/100,width=length*widthPercent/100;
  html.push("<polygon");appendAttribute(html,"data-clock-hand",name);
  appendAttribute(html,"points",`50,${toCss(50-.01*length)} ${toCss(50-width)},${toCss(50-.15*length)} 50,${toCss(50-length)} ${toCss(50+width)},${toCss(50-.15*length)} 50,${toCss(50-.01*length)}`);
  appendAttribute(html,"transform",`rotate(${angle} 50 50)`);appendAttribute(html,"stroke",stroke);appendAttribute(html,"fill",fill);
  html.push(' stroke-width="1"/>');
}

function appendArrowIndicator(
  html: string[],
  arrowIndicator: HmiArrowIndicator,
  context: HmiHtmlConvertContext,
): void {
  const [minimum, maximum] = resolveScaleRange(arrowIndicator, context);
  const value = resolveScaleValue(arrowIndicator, minimum, maximum, context);
  const ratio = (value - minimum) / (maximum - minimum);
  const vertical = getStaticValue(arrowIndicator.orientation) === 1;
  const position = toCss(ratio * 100);
  const markerStyle = vertical
    ? `position: absolute; left: 50%; bottom: ${position}%; transform: translate(-50%, 50%);`
    : `position: absolute; top: 50%; left: ${position}%; transform: translate(-50%, -50%);`;

  html.push("<div");
  appendCommonAttributes(html, arrowIndicator, context, true, "overflow: hidden;");
  appendAttribute(html, "data-min", toCss(minimum));
  appendAttribute(html, "data-max", toCss(maximum));
  appendAttribute(html, "data-value", toCss(value));
  appendAttribute(html, "data-orientation", vertical ? "vertical" : "horizontal");
  html.push(`><span style="${markerStyle}">${vertical ? "▲" : "▶"}</span></div>`);
}

function appendMediaControl(html: string[], mediaControl: HmiMediaControl, context: HmiHtmlConvertContext): void {
  let source = getStaticValue(mediaControl.source);
  if (!source?.trim() && mediaControl.source?.kind === HmiPropertyKind.Expression)
    source = (mediaControl.source as HmiExpressionProperty<string>).expression;
  const autoPlay = resolvePropertyPreview(mediaControl.autoPlay);
  html.push("<div");
  appendCommonAttributes(html, mediaControl, context, true,
    "display: flex; flex-direction: column; overflow: hidden;");
  appendAttribute(html, "data-media-playback", resolvePropertyPreview(mediaControl.playbackCommand));
  appendAttribute(html, "data-media-toggle", resolvePropertyPreview(mediaControl.fullScreenToggle));
  appendAttribute(html, "data-media-source", resolvePropertyPreview(mediaControl.source));
  appendAttribute(html, "data-auto-play", autoPlay);
  appendAttribute(html, "data-video-output", resolvePropertyPreview(mediaControl.videoOutput));
  appendAttribute(html, "data-show-toolbar", resolvePropertyPreview(mediaControl.showToolbar));
  appendAttribute(html, "data-show-status-bar", resolvePropertyPreview(mediaControl.showStatusBar));
  appendAttribute(html, "data-toolbar-background-color", resolvePropertyPreview(mediaControl.toolbarBackgroundColor));
  appendAttribute(html, "data-toolbar-foreground-color", resolvePropertyPreview(mediaControl.toolbarForegroundColor));
  appendAttribute(html, "data-status-bar-background-color", resolvePropertyPreview(mediaControl.statusBarBackgroundColor));
  appendAttribute(html, "data-status-bar-foreground-color", resolvePropertyPreview(mediaControl.statusBarForegroundColor));
  html.push(">");
  const bar = (role: string, background: HmiProperty<HmiColor> | undefined, foreground: HmiProperty<HmiColor> | undefined, font: HmiFont | undefined, text: string) => {
    const style = ["flex: 0 0 auto; padding: 2px 4px;"];
    appendColorStyle(style, "background-color", background); appendColorStyle(style, "color", foreground);
    if (font) appendFont(style, font.getForCulture(context.options.cultureLcid));
    html.push('<div role="', role, '" style="', style.join(""), '">', text, "</div>");
  };
  if (getStaticValue(mediaControl.showToolbar) === true)
    bar("toolbar", mediaControl.toolbarBackgroundColor, mediaControl.toolbarForegroundColor, mediaControl.toolbarFont, "Media commands not loaded");
  html.push("<div style=\"flex: 1 1 auto; display: grid; place-items: center; overflow: hidden;\">Media not loaded</div>");
  if (source?.trim())
    html.push("<div style=\"overflow: hidden; overflow-wrap: anywhere;\">Source: ", escapeHtml(source), "</div>");
  if (autoPlay !== undefined)
    html.push("<div>Autoplay: ", escapeHtml(autoPlay), "</div>");
  if (getStaticValue(mediaControl.showStatusBar) === true)
    bar("status", mediaControl.statusBarBackgroundColor, mediaControl.statusBarForegroundColor, mediaControl.statusBarFont, "Media status not loaded");
  html.push("</div>");
}

function appendNcPartProgramControl(html: string[], control: HmiNcPartProgramControl, context: HmiHtmlConvertContext): void {
  html.push("<div");
  appendCommonAttributes(html, control, context, true, createControlWindowStyle(control, "overflow: hidden;"));
  appendAttribute(html, "data-list-background-color", resolvePropertyPreview(control.listBackgroundColor));
  appendAttribute(html, "data-list-foreground-color", resolvePropertyPreview(control.listForegroundColor));
  appendAttribute(html, "data-selection-background-color", resolvePropertyPreview(control.selectionBackgroundColor));
  appendAttribute(html, "data-selection-foreground-color", resolvePropertyPreview(control.selectionForegroundColor));
  appendAttribute(html, "data-alternating-row-background-color", resolvePropertyPreview(control.alternatingRowBackgroundColor));
  appendAttribute(html, "data-grid-line-color", resolvePropertyPreview(control.gridLineColor));
  appendAttribute(html, "data-show-grid-lines", resolvePropertyPreview(control.showGridLines));
  appendAttribute(html, "data-button-background-color", resolvePropertyPreview(control.buttonBackgroundColor));
  appendAttribute(html, "data-button-border-background-color", resolvePropertyPreview(control.buttonBorderBackgroundColor));
  appendAttribute(html, "data-button-border-color", resolvePropertyPreview(control.buttonBorderColor));
  appendAttribute(html, "data-button-first-gradient-color", resolvePropertyPreview(control.buttonFirstGradientColor));
  appendAttribute(html, "data-button-middle-gradient-color", resolvePropertyPreview(control.buttonMiddleGradientColor));
  appendAttribute(html, "data-button-second-gradient-color", resolvePropertyPreview(control.buttonSecondGradientColor));
  appendAttribute(html, "data-button-border-width", resolvePropertyPreview(control.buttonBorderWidth));
  appendAttribute(html, "data-button-corner-radius", resolvePropertyPreview(control.buttonCornerRadius));
  appendAttribute(html, "data-button-edge-style", resolvePropertyPreview(control.buttonEdgeStyle));
  appendAttribute(html, "data-button-back-fill-style", resolvePropertyPreview(control.buttonBackFillStyle));
  appendAttribute(html, "data-button-first-gradient-offset", resolvePropertyPreview(control.buttonFirstGradientOffset));
  appendAttribute(html, "data-button-second-gradient-offset", resolvePropertyPreview(control.buttonSecondGradientOffset));
  appendAttribute(html, "data-use-button-first-gradient", resolvePropertyPreview(control.useButtonFirstGradient));
  appendAttribute(html, "data-use-button-second-gradient", resolvePropertyPreview(control.useButtonSecondGradient));
  appendAttribute(html, "data-textual-objects-border-background-color", resolvePropertyPreview(control.textualObjectsBorderBackgroundColor));
  appendAttribute(html, "data-textual-objects-border-color", resolvePropertyPreview(control.textualObjectsBorderColor));
  appendAttribute(html, "data-textual-objects-border-width", resolvePropertyPreview(control.textualObjectsBorderWidth));
  appendAttribute(html, "data-textual-objects-corner-radius", resolvePropertyPreview(control.textualObjectsCornerRadius));
  appendAttribute(html, "data-textual-objects-edge-style", resolvePropertyPreview(control.textualObjectsEdgeStyle));
  html.push(' role="region" aria-label="NC part program viewer" data-preview="appearance"><div style="overflow:auto;height:100%;"><div>NC program data not decoded</div>');
  const content: string[] = [];
  appendColorStyle(content, "background-color", control.listBackgroundColor);
  appendColorStyle(content, "color", control.listForegroundColor);
  if (control.contentFont) appendFont(content, control.contentFont.getForCulture(context.options.cultureLcid));
  sample("list", "List appearance", content);
  const selection: string[] = [];
  appendColorStyle(selection, "background-color", control.selectionBackgroundColor);
  appendColorStyle(selection, "color", control.selectionForegroundColor);
  sample("selection", "Selection appearance", selection);
  const alternate: string[] = [];
  appendColorStyle(alternate, "background-color", control.alternatingRowBackgroundColor);
  appendColorStyle(alternate, "color", control.listForegroundColor);
  sample("alternate", "Alternating row appearance", alternate);
  const button: string[] = [];
  appendColorStyle(button, "background-color", control.buttonBackgroundColor);
  appendColorStyle(button, "border-color", control.buttonBorderColor);
  appendHeaderBorderWidth(button, control.buttonBorderWidth);
  const buttonRadius = getStaticValue(control.buttonCornerRadius);
  if (buttonRadius !== undefined && buttonRadius >= 0) button.push(`border-radius: ${toCss(buttonRadius)}px;`);
  appendColorGradientStyle(button, createColorGradient({
    backgroundColor: control.buttonBackgroundColor, firstGradientColor: control.buttonFirstGradientColor, firstGradientOffset: control.buttonFirstGradientOffset,
    middleGradientColor: control.buttonMiddleGradientColor, secondGradientColor: control.buttonSecondGradientColor, secondGradientOffset: control.buttonSecondGradientOffset,
    useFirstGradient: control.useButtonFirstGradient, useSecondGradient: control.useButtonSecondGradient,
  }));
  sample("button", "Button appearance", button);
  const text: string[] = [];
  appendColorStyle(text, "border-color", control.textualObjectsBorderColor);
  appendHeaderBorderWidth(text, control.textualObjectsBorderWidth);
  const textRadius = getStaticValue(control.textualObjectsCornerRadius);
  if (textRadius !== undefined && textRadius >= 0) text.push(`border-radius: ${toCss(textRadius)}px;`);
  sample("text", "Text field appearance", text);
  html.push("</div></div>");

  function sample(kind: string, label: string, style: string[]): void {
    html.push('<div data-appearance="', kind, '" style="padding:4px;', style.join(""), '">', label, "</div>");
  }
}

function appendNcKeyboardControl(html: string[], control: HmiNcKeyboardControl, context: HmiHtmlConvertContext): void {
  html.push("<div");
  appendCommonAttributes(html, control, context, true, createControlWindowStyle(control, "overflow: hidden;"));
  appendAttribute(html, "data-keyboard-style", resolvePropertyPreview(control.keyboardStyle));
  appendAttribute(html, "data-keyboard-background-color", resolvePropertyPreview(control.keyboardBackgroundColor));
  html.push(' role="region" aria-label="NC keyboard" data-preview="palette">');
  const style = ["overflow: auto; height: 100%;"];
  appendColorStyle(style, "background-color", control.keyboardBackgroundColor);
  html.push('<div class="hmi-nc-keyboard-palette" style="', style.join(""), '"><div>NC keyboard layout not decoded</div><table><thead><tr><th>Key class</th><th>Normal state</th><th>Pressed state</th></tr></thead><tbody>');
  for (const [kind, label, appearance] of [["normal", "Normal keys", control.normalKeys], ["special", "Special keys", control.specialKeys], ["enter", "Enter key", control.enterKey]] as const) {
    html.push('<tr data-key-class="', kind, '"><th>', label, "</th><td>");
    state("normal", appearance.normalBackgroundColor, appearance.normalForegroundColor);
    html.push("</td><td>"); state("pressed", appearance.pressedBackgroundColor, appearance.pressedForegroundColor);
    html.push("</td></tr>");
  }
  html.push("</tbody></table></div></div>");

  function state(name: string, background: HmiProperty<HmiColor> | undefined, foreground: HmiProperty<HmiColor> | undefined): void {
    html.push('<span class="hmi-nc-key-preview"');
    appendAttribute(html, "data-key-state", name);
    appendAttribute(html, "data-background-color", resolvePropertyPreview(background));
    appendAttribute(html, "data-foreground-color", resolvePropertyPreview(foreground));
    const keyStyle = ["display: inline-block; min-width: 6em; padding: 2px 4px;"];
    appendColorStyle(keyStyle, "background-color", background); appendColorStyle(keyStyle, "color", foreground);
    html.push(' style="', keyStyle.join(""), '">', background === undefined && foreground === undefined ? "Not configured" : "Preview", "</span>");
  }
}

async function appendWebControl(
  html: string[], webControl: HmiWebControl, context: HmiHtmlConvertContext,
  project?: IHmiProject & { getProjectDocument?: (url: string) => Promise<{bytes: Uint8Array; mime: string} | undefined> },
): Promise<void> {
  let url = getStaticValue(webControl.url);
  if (!url?.trim())
    url = getStaticValue(webControl.homeUrl);
  const showAddressBar = webControl.showAddressBar === undefined
    || getStaticValue(webControl.showAddressBar) === true;

  html.push("<div");
  appendCommonAttributes(
    html,
    webControl,
    context,
    true,
    "display: flex; flex-direction: column; overflow: hidden;",
  );
  appendAttribute(html, "data-url", url);
  if (webControl.isPdfView) {
    html.push(' data-hmi-pdf-view></div>');
    return;
  }
  appendBooleanAttribute(
    html,
    "data-use-parameter-placeholders",
    getStaticValue(webControl.useParameterPlaceholders) === true,
  );
  appendAttribute(html, "data-navigate-back", resolvePropertyPreview(webControl.navigateBack));
  appendAttribute(html, "data-navigate-forward", resolvePropertyPreview(webControl.navigateForward));
  appendAttribute(html, "data-stop", resolvePropertyPreview(webControl.stop));
  appendAttribute(html, "data-refresh", resolvePropertyPreview(webControl.refresh));
  html.push(">");
  if (showAddressBar) {
    html.push("<div style=\"flex: 0 0 auto; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; border-bottom: 1px solid currentColor; padding: 2px 4px;\">");
    html.push(escapeHtml(url ?? ""), "</div>");
  }
  if (webControl.projectDocumentsOnly) {
    const file = url && await project?.getProjectDocument?.(url);
    if (file && ["image/jpeg", "image/png", "application/pdf"].includes(file.mime)) {
      const encoded = toBase64(file.bytes);
      if (file.mime === "application/pdf") {
        html.push('<div style="overflow:auto;" data-hmi-report-pdf="', encoded, '"></div>');
      } else {
        html.push('<img alt="" style="width:100%;height:100%;min-height:0;object-fit:contain;" src="data:',
          file.mime, ';base64,', encoded, '">');
      }
    } else if (!showAddressBar) html.push(escapeHtml(url ?? ""));
    html.push("</div>");
    return;
  }
  let frameUrl = "about:blank";
  try {
    const address = new URL(url ?? "");
    if (address.protocol === "http:" || address.protocol === "https:") frameUrl = url!;
  } catch { /* Unresolved URLs keep an empty browser until a binding supplies a URL. */ }
  html.push("<iframe title=\"Web browser\" sandbox=\"allow-scripts allow-forms allow-same-origin\" referrerpolicy=\"no-referrer\" style=\"flex: 1 1 auto; width: 100%; min-height: 0; border: 0;\"");
  appendAttribute(html, "src", frameUrl);
  html.push("></iframe></div>");
}

function appendPerformanceGanttControl(html: string[], control: HmiPerformanceGanttControl, context: HmiHtmlConvertContext): void {
  const culture = context.options.cultureLcid;
  const flag = (property: HmiProperty<boolean> | undefined) => resolveStaticValue(property, context, tryConvertFaceplateBooleanValue);
  const snapshots = context.options.performanceGanttSnapshots?.(control) ?? [];
  const valid = new Map<string, (typeof snapshots)[number]>();
  for (const snapshot of snapshots)
    if (snapshot.start < snapshot.end && !valid.has(snapshot.timeframe)) valid.set(snapshot.timeframe, snapshot);
  const configured = control.timeframes.length
    ? control.timeframes.filter(frame => frame.visible !== false)
    : [...valid.keys()].map(name => ({ name, begin: undefined, end: undefined }));
  const frames = configured.map(frame => ({ frame, snapshot: valid.get(frame.name) }));
  const hasData = frames.some(({ snapshot }) => snapshot !== undefined);
  const showToolbar = flag(control.showToolbar);
  const isZoomButton = (button: HmiPerformanceGanttToolbarButton) =>
    button.visible !== false && button.enabled !== false && button.active !== false && button.zoomCommand !== undefined;
  const canZoom = showToolbar && control.toolbarButtons.some(isZoomButton);
  const zoomLabels = { area: "Zoom Area", in: "Zoom In", out: "Zoom Out", original: "Original View" };
  const allLanes = frames.flatMap(({ snapshot }) => snapshot?.lanes ?? []);
  const equipment: HmiPerformanceGanttItem[] = control.equipment.length
    ? control.equipment.filter(entry => entry.visible !== false)
    : [...new Set(allLanes.map(lane => lane.equipment))].map(name => ({ name }));
  const operands: HmiPerformanceGanttItem[] = control.operands.length
    ? control.operands.filter(entry => entry.visible !== false)
    : [...new Set(allLanes.map(lane => lane.operand))].map(name => ({ name }));
  const pairKey = (equip: string, operand: string) => JSON.stringify([equip, operand]);
  const visibility = new Map(control.visibilityOverrides.filter(entry => entry.indicatorType === undefined || entry.indicatorType === 2)
    .map(entry => [pairKey(entry.equipment, entry.operand), entry.visible]));
  const lanes = equipment.flatMap(equip => operands.filter(operand => visibility.get(pairKey(equip.name, operand.name)) !== false)
    .map(operand => ({ equip, operand })));
  const showNumber = flag(control.showNumberColumn);
  const showEquipment = flag(control.showEquipmentColumn);
  const showIndicator = flag(control.showIndicatorColumn) !== false;
  const showPeriod = flag(control.showPeriodColumn);
  const showFrequency = flag(control.showFrequencyColumn);
  const useEquipmentColor = flag(control.useEquipmentColor);
  const useIndicatorColor = flag(control.useIndicatorColor);
  const status = hasData ? (lanes.length ? "Performance snapshot" : "No visible operands") : "Performance data not loaded";
  const contentStyle = ["flex:1 1 auto;min-height:0;overflow:auto;"];
  appendColorStyle(contentStyle, "background-color", control.contentBackgroundColor);
  appendColorStyle(contentStyle, "color", control.contentForegroundColor);
  if (control.contentFont) appendFont(contentStyle, control.contentFont.getForCulture(culture));
  const headerStyle = ["text-align:left;padding:2px 6px;"];
  appendColorStyle(headerStyle, "background-color", control.headerBackgroundColor);
  if (control.headerFont) appendFont(headerStyle, control.headerFont.getForCulture(culture));
  const borderColor = getStaticValue(control.headerBorderColor);
  if (borderColor) headerStyle.push(`border:1px solid ${colorToCss(borderColor)};`);

  const utc = (value: Date) => value.toISOString().replace("T", " ").replace("Z", " UTC");
  const label = (item: HmiPerformanceGanttItem) => item.displayName?.trim() ? item.displayName : item.name;
  const header = (title: string, timeline = false) => {
    html.push('<th scope="col"');
    if (timeline) html.push(" data-gantt-range-label");
    appendAttribute(html, "style", headerStyle.join(""));
    html.push(">", escapeHtml(title), "</th>");
  };
  const cell = (value?: string, color?: HmiColor) => {
    html.push("<td");
    appendAttribute(html, "style", color ? `padding:2px 6px;color:${colorToCss(color)};` : "padding:2px 6px;");
    html.push(">", escapeHtml(value ?? ""), "</td>");
  };
  html.push("<div");
  appendCommonAttributes(html, control, context, true, "display:flex;flex-direction:column;overflow:hidden;");
  html.push(" data-performance-gantt>");
  appendTimerArchiveActions(html, control, context);
  appendPerformanceSelection(html, control, culture);
  if (flag(control.showTitle))
    html.push('<div style="flex:none;padding:2px 6px;">', escapeHtml(control.caption?.getText(culture) ?? control.name ?? ""), "</div>");
  if (showToolbar) {
    html.push('<div role="toolbar" aria-label="Performance timeline" style="flex:none;display:flex;overflow:auto;">');
    for (const button of control.toolbarButtons.filter(button => button.visible !== false)) {
      html.push('<button type="button"');
      if (hasData && isZoomButton(button)) {
        appendAttribute(html, "data-gantt-zoom-command", button.zoomCommand);
        if (button.zoomCommand === "area") appendAttribute(html, "aria-pressed", "false");
      } else if (button.sourceId !== 4 || !appendPerformancePrint(html, control)) html.push(" disabled");
      const icon = performanceToolbarIcon(button.sourceId, button.name, culture);
      if (icon) appendAttribute(html, "aria-label", icon.label);
      appendAttribute(html, "title", button.tooltip?.getText(culture)?.trim() || icon?.label);
      html.push(">", icon?.svg ?? escapeHtml(button.zoomCommand ? zoomLabels[button.zoomCommand] : button.name ?? ""), "</button>");
    }
    html.push("</div>");
  }
  html.push("<div");
  appendAttribute(html, "style", contentStyle.join(""));
  html.push(">");
  if (!frames.length || !hasData && !flag(control.showStatusBar))
    html.push('<div data-performance-gantt-state style="padding:2px 6px;">', status, "</div>");
  for (const { frame, snapshot } of frames) {
    const data = new Map<string, (typeof allLanes)[number]>();
    for (const lane of snapshot?.lanes ?? []) {
      const key = pairKey(lane.equipment, lane.operand);
      if (!data.has(key)) data.set(key, lane);
    }
    const zoomable = !!canZoom && snapshot !== undefined;
    html.push('<table style="border-collapse:collapse;width:100%;"');
    if (zoomable) {
      appendAttribute(html, "data-gantt-range-start", String(snapshot.start.getTime()));
      appendAttribute(html, "data-gantt-range-end", String(snapshot.end.getTime()));
    }
    html.push("><caption>", escapeHtml(frame.name), "</caption><thead><tr>");
    if (showNumber) header("No.");
    if (showEquipment) header("Equipment");
    if (showIndicator) header("Indicator");
    if (showPeriod) header("Period (s)");
    if (showFrequency) header("Frequency");
    header(snapshot ? `${utc(snapshot.start)} – ${utc(snapshot.end)}` : performanceRange(frame, context.options.cultureLcid), zoomable);
    html.push("</tr></thead><tbody>");
    for (const [index, { equip, operand }] of lanes.entries()) {
      const lane = data.get(pairKey(equip.name, operand.name));
      html.push("<tr");
      appendAttribute(html, "data-equipment", equip.name);
      appendAttribute(html, "data-operand", operand.name);
      const alternate = getStaticValue(control.alternateRowColor);
      if (index % 2 === 1 && alternate) appendAttribute(html, "style", `background-color:${colorToCss(alternate)};`);
      html.push(">");
      if (showNumber) cell(String(index + 1));
      if (showEquipment) cell(label(equip), useEquipmentColor ? equip.foregroundColor : undefined);
      if (showIndicator) cell(label(operand), useIndicatorColor ? operand.foregroundColor : undefined);
      if (showPeriod) {
        const seconds = lane?.periodSeconds;
        cell(seconds !== undefined && Number.isFinite(seconds) && seconds >= 0 ? toCss(seconds) : undefined);
      }
      if (showFrequency) {
        const frequency = lane?.frequency;
        cell(frequency !== undefined && Number.isInteger(frequency) && frequency >= 0 ? String(frequency) : undefined);
      }
      html.push('<td style="width:100%;min-width:120px;padding:2px 4px;"><div style="height:1em;position:relative;"');
      if (zoomable) html.push(" data-gantt-track");
      html.push(">");
      if (lane && snapshot) {
        const rangeStart = snapshot.start.getTime();
        const rangeEnd = snapshot.end.getTime();
        for (const interval of lane.intervals) {
          const start = Math.max(interval.start.getTime(), rangeStart);
          const end = Math.min(interval.end.getTime(), rangeEnd);
          if (!(start < end)) continue;
          const left = (start - rangeStart) / (rangeEnd - rangeStart) * 100;
          const width = (end - start) / (rangeEnd - rangeStart) * 100;
          const color = interval.color ?? (useIndicatorColor ? operand.backgroundColor : undefined) ??
            (useEquipmentColor ? equip.backgroundColor : undefined);
          const tooltip = interval.tooltip ?? operand.tooltip;
          const description = `${label(equip)} / ${label(operand)}: ${utc(new Date(start))} – ${utc(new Date(end))}`;
          html.push('<div data-gantt-interval role="img"');
          if (zoomable) {
            appendAttribute(html, "data-gantt-interval-start", String(start));
            appendAttribute(html, "data-gantt-interval-end", String(end));
          }
          appendAttribute(html, "aria-label", description);
          appendAttribute(html, "title", tooltip?.trim() ? tooltip : description);
          appendAttribute(html, "style", `position:absolute;top:0;bottom:0;left:${toCss(left)}%;width:${toCss(width)}%;background-color:${color ? colorToCss(color) : "#356da4"};`);
          html.push("></div>");
        }
      }
      html.push("</div></td></tr>");
    }
    html.push("</tbody></table>");
  }
  html.push("</div>");
  if (flag(control.showStatusBar))
    html.push('<div role="status" style="flex:none;padding:2px 6px;">', status,
      escapeHtml(performancePanels(control).filter(panel => panel.visible !== false)
        .map(panel => panel.text?.getText(context.options.cultureLcid)).filter(Boolean).map(text => " · " + text).join("")), "</div>");
  html.push("</div>");
}

function appendPerformancePrint(html: string[], control: HmiOcxControl | HmiPerformanceGanttControl | HmiOnlineTableControl): boolean {
  const button = control.printButton;
  if (!button?.visible || button.controlId !== 4) return false;
  appendAttribute(html, "data-performance-print", "4");
  if (!button.enabled || !button.active) html.push(" disabled");
  return true;
}

interface PerformanceViewSelection {
  numericSources?: readonly {equipment:string; name:string; source:string}[];
  operands?: readonly Partial<HmiPerformanceGanttItem>[];
  performanceToolbarVisible?: boolean;
  indicators?: readonly {
    equipment: string; name: string; unit?: string; formula?: string;
    outputs?: readonly {cycle: string; tag: string}[];
    inputs: readonly {equipment: string; name: string; kind: "kpi" | "operand"; source?: string;
      states?: readonly {name: string; minimum: number; maximum: number}[]}[];
  }[];
  contextGroupBy?: string;
  specFilters?: readonly {name: string; specId?: string; operator?: number; operand?: string}[];
  equipment?: readonly Partial<HmiPerformanceGanttItem>[];
  kpis?: readonly Partial<HmiPerformanceGanttItem>[];
  timeframes?: readonly Partial<HmiPerformanceGanttControl["timeframes"][number]>[];
  performanceStatusVisible?: boolean;
  performanceStatusElements?: readonly { name?: string; visible?: boolean; text?: HmiMultilingualText }[];
}

function appendPerformanceSelection(html: string[], control: object, locale?: number) {
  const {contextGroupBy, specFilters, kpis, timeframes} = control as PerformanceViewSelection;
  const lines: string[] = [];
  if (control instanceof HmiOnlineTableControl) {
    for (const frame of timeframes ?? []) {
      if (frame.visible === false) continue;
      const range = performanceRange(frame, locale);
      if (range) lines.push([frame.name, range].filter(Boolean).join(" · "));
    }
  }
  if (!(control instanceof HmiOcxControl) && kpis?.length)
    lines.push("KPI: " + kpis.map(kpi => kpi.displayName || kpi.name).join(" · "));
  if (contextGroupBy) lines.push((locale === 1031 ? "Gruppierung: " : "Group by: ") + contextGroupBy);
  for (const filter of specFilters ?? []) {
    const parts = [filter.specId || filter.name];
    if (filter.operator !== undefined) parts.push(["=", "≠", "<", "≤", ">", "≥", "LIKE"][filter.operator] ?? String(filter.operator));
    if (filter.operand !== undefined) parts.push(String(filter.operand));
    lines.push("Filter: " + parts.join(" "));
  }
  if (!lines.length) return;
  html.push('<div data-performance-selection style="flex:none;padding:4px 6px;background:#edf1f4;color:#192830;overflow-wrap:anywhere">',
    lines.map(line => escapeHtml(line)).join("<br>"), "</div>");
}

function performancePanels(control: object) {
  return (control as PerformanceViewSelection).performanceStatusElements ?? [];
}

function performanceRange(frame: Partial<HmiPerformanceGanttControl["timeframes"][number]>, locale?: number): string {
  const units = ["s", "min", "h", "d"];
  const duration = (length?: number, unit?: number) => length !== undefined && unit !== undefined && units[unit]
    ? length + " " + units[unit] : "";
  if (frame.mode === 2) {
    const offset = duration(frame.inPast, frame.inPastUnit);
    return [duration(frame.length, frame.lengthUnit), frame.inPast && offset ? (locale === 1031 ? "Versatz " : "Offset ") + offset : ""]
      .filter(Boolean).join(" · ");
  }
  if (frame.mode === 3) return [duration(frame.length, frame.lengthUnit), frame.begin].filter(Boolean).join(locale === 1031 ? " vor " : " before ");
  if (frame.mode === 1) return [frame.begin, duration(frame.length, frame.lengthUnit)].filter(Boolean).join(" · ");
  return [frame.begin, frame.end].filter(Boolean).join(" – ");
}

function appendIndicatorDetails(html: string[], control: PerformanceViewSelection, german: boolean,
  history: HmiHtmlConvertOptions["performanceHistory"]): void {
  if (!control.indicators?.length) return;
  const labels = (items: PerformanceViewSelection["equipment"]) =>
    new Map(items?.filter(item => item.visible !== false).map(item => [item.name, item.displayName?.trim() || item.name]));
  const equipment = labels(control.equipment), kpis = labels(control.kpis);
  const selected = control.indicators.filter(item => equipment.has(item.equipment) && kpis.has(item.name));
  if (!selected.length) return;
  html.push('<details style="padding:6px;overflow-wrap:anywhere"><summary style="cursor:pointer;font-weight:bold">',
    german ? "KPI-Formeln und Datenquellen" : "KPI formulas and data sources", '</summary>');
  for (const item of selected) {
    const title = [equipment.get(item.equipment), kpis.get(item.name)].join(" · ") + (item.unit ? " [" + item.unit + "]" : "");
    html.push('<div style="padding:6px 0;border-top:1px solid #dce1e6"><strong>', escapeHtml(title), '</strong>');
    if (item.formula) html.push('<div><code>', escapeHtml(item.formula), '</code></div>');
    for (const input of item.inputs) {
      const prefix = input.equipment === item.equipment ? "" : input.equipment + " · ";
      html.push('<div>', escapeHtml(prefix + (input.kind === "kpi" ? "KPI · " : "") + input.name));
      if (input.source) html.push(' → <code>', escapeHtml(input.source), '</code>');
      if (history?.attached && input.source) {
        const time = (ms: number) => new Date(ms).toISOString().replace("T", " ").replace("Z", "");
        const series = history.sources(input.source);
        if (!series.length) html.push('<div style="color:#576674">', german ? "Keine Messreihe" : "No recorded series", '</div>');
        const samples = (rows: typeof series, range?: {from:number; to:number}) => {
          for (const row of rows) {
            const stats = row.good ? " · Min " + row.minimum + " · Max " + row.maximum : "";
            html.push('<div data-performance-history style="padding:4px 8px;border-left:3px solid #438475">',
              escapeHtml(row.source), '<br>', time(row.from), ' – ', time(row.to), ' UTC<br>',
              escapeHtml(row.good + (german ? " gültig · " : " valid · ") + row.bad + (german ? " ungültig" : " invalid") + stats), '</div>');
            if (!input.states?.length) continue;
            const changes = history.stateChanges(row.source, input.states, range);
            if (!changes) continue;
            html.push('<div data-performance-changes style="padding:4px 8px">',
              escapeHtml(changes.pairs + (german ? " Messpaare · " : " sample pairs · ") +
                changes.gaps + (german ? " Zeitlücken · " : " time gaps · ") +
                changes.unmapped + (german ? " ohne Zuordnung" : " unmapped")));
            if (changes.pairs) {
              const counts = new Map<string, number>();
              const labels = input.states.map((state, index) => {
                const count = changes.entries[index]!;
                counts.set(input.name + "." + state.name + ".Counter", count);
                return state.name + " " + count;
              });
              html.push("<br>", german ? "Eintritte · " : "Entries · ", escapeHtml(labels.join(" · ")));
              // Evaluate only sums of explicitly bound state counters over this series.
              const terms = item.formula?.split("+").map(term => term.trim());
              if (item.inputs.length === 1 && counts.size === input.states.length && terms?.length &&
                  terms.every(term => counts.has(term))) {
                const total = terms.reduce((sum, term) => sum + counts.get(term)!, 0);
                html.push('<br><strong data-performance-counter-sum>',
                  german ? "Formel aus beobachteten Übergängen · " : "Formula from observed transitions · ",
                  String(total), "</strong>");
              }
            }
            html.push("</div>");
          }
        };
        samples(series);
        if (series.length) for (const frame of control.timeframes ?? []) {
          if (frame.visible === false) continue;
          const range = history.window(frame);
          const label = frame.mode === 2 ? (german ? "Bezug: Archivende" : "Relative to archive end")
            : (german ? "Projektzeit als UTC" : "Project time as UTC");
          html.push('<details data-performance-window style="margin:4px 8px"><summary style="cursor:pointer">',
            escapeHtml([frame.name, performanceRange(frame, german ? 1031 : 1033), label].filter(Boolean).join(" · ")), '</summary>');
          if (range) {
            html.push('<div>(', time(range.from), ' – ', time(range.to), '] UTC</div>');
            const rows = history.sources(input.source, range);
            if (rows.length) samples(rows, range);
            else html.push(german ? "Keine Messwerte im Zeitfenster" : "No samples in this window");
          } else html.push(german ? "Ungültiges Zeitfenster" : "Invalid time window");
          html.push('</details>');
        }
      }
      if (input.states?.length) {
        html.push('<dl style="display:grid;grid-template-columns:max-content 1fr;gap:2px 12px;margin:4px 12px">');
        for (const state of input.states) {
          const range = state.minimum === state.maximum ? String(state.minimum) : state.minimum + "–" + state.maximum;
          html.push('<dt>', escapeHtml(range), '</dt><dd style="margin:0">', escapeHtml(state.name), '</dd>');
        }
        html.push('</dl>');
      }
      html.push('</div>');
    }
    html.push('</div>');
  }
  html.push('</details>');
}

function recordedIndicators(control: PerformanceViewSelection, german: boolean, history: HmiHtmlConvertOptions["performanceHistory"]) {
  if (!history?.attached) return "";
  const visible = (items: PerformanceViewSelection["equipment"], name: string) =>
    items?.find(item => item.visible !== false && item.name === name);
  const frames = control.timeframes?.filter(frame => frame.visible !== false) ?? [];
  if (control.timeframes?.length && !frames.length) return "";
  const rows: string[] = [];
  const format = new Intl.NumberFormat(german ? "de-DE" : "en-US", {maximumSignificantDigits: 7});
  for (const item of control.indicators ?? []) {
    const equipment = visible(control.equipment, item.equipment), kpi = visible(control.kpis, item.name);
    if (!equipment || !kpi) continue;
    for (const output of item.outputs ?? []) {
      for (const frame of frames.length ? frames : [undefined]) {
        const range = frame && history.window(frame);
        if (frame && !range) continue;
        for (const row of history.sources(output.tag, range)) {
          const label = [equipment.displayName || item.equipment, kpi.displayName || item.name].join(" · ");
          const window = frame ? [frame.name, performanceRange(frame, german ? 1031 : 1033),
            frame.mode === 2 ? (german ? "Bezug Archivende" : "Relative to archive end") : ""].filter(Boolean).join(" · ") : "";
          const value = row.latest === undefined ? (german ? "Ungültig" : "Invalid")
            : format.format(row.latest) + (item.unit ? " " + item.unit : "");
          rows.push('<div data-performance-result style="padding:6px;border-bottom:1px solid #dce1e6;overflow-wrap:anywhere">',
            '<strong>', escapeHtml(label), '</strong> · <b>', escapeHtml(value), '</b><br>',
            escapeHtml([window, new Date(row.to).toISOString().replace("T"," ").replace("Z"," UTC")].filter(Boolean).join(" · ")),
            '<br><small>', escapeHtml([output.cycle, row.source].filter(Boolean).join(" · ")), '</small></div>');
        }
      }
    }
  }
  return rows.join("");
}

// Display the configured selection even when the PerformanceMonitor archive is unavailable.
function appendPerformanceView(html: string[], control: HmiOcxControl & PerformanceViewSelection, context: HmiHtmlConvertContext): boolean {
  if (!control.kpis || !control.equipment || !control.timeframes) return false;
  const locale = context.options.cultureLcid;
  const german = locale === 1031;
  const names = (items: readonly Partial<HmiPerformanceGanttItem>[]) =>
    items.filter(item => item.visible !== false).map(item => item.displayName?.trim() || item.name).filter(Boolean).join(" · ");
  html.push("<div");
  appendCommonAttributes(html, control, context, true, "display:flex;flex-direction:column;overflow:auto;background:white;color:#192830;font:13px Arial,sans-serif;");
  const history = context.options.performanceHistory;
  const results = recordedIndicators(control, german, history);
  html.push(' data-performance-view><div style="background:#e8edf2;padding:6px"><strong>PerformanceMonitor</strong> · ',
    results ? (german ? "Letzte archivierte KPI-Werte je Zeitraum" : "Latest recorded KPI samples per period")
      : german ? "Keine KPI-Ergebnisse geladen" : "No KPI results loaded", "</div>");
  if (history && control.indicators?.some(item => item.outputs?.length || item.inputs.some(input => input.source))) {
    html.push('<div style="padding:6px;display:flex;flex-wrap:wrap;gap:6px;align-items:center">',
      german ? "Rohwerte · gesamtes Tag Logging" : "Raw values · all Tag Logging segments",
      '<button type="button" data-trend-backup="24">', german ? "Archiv laden…" : "Attach archive…", '</button>');
    if (history.attached) html.push('<button type="button" data-trend-backup="25">',
      german ? "Archiv entfernen…" : "Detach archive…", '</button>');
    html.push('</div>');
  }
  if (results) html.push(results);
  if (control.performanceToolbarVisible && control.printButton?.visible) {
    html.push('<div role="toolbar"><button type="button"');
    appendPerformancePrint(html, control);
    html.push(">", german ? "Drucken" : "Print", "</button></div>");
  }
  for (const [label, value] of [[german ? "Anlagen" : "Equipment", names(control.equipment)], ["KPI", names(control.kpis)]]) {
    html.push('<div style="padding:6px;border-bottom:1px solid #dce1e6"><strong>', label!, "</strong><br>", escapeHtml(value || "—"), "</div>");
  }
  for (const frame of control.timeframes) {
    if (frame.visible === false) continue;
    html.push('<div style="padding:6px">', escapeHtml([frame.name, performanceRange(frame, locale)].filter(Boolean).join(" · ")), "</div>");
  }
  appendPerformanceSelection(html, control, locale);
  appendIndicatorDetails(html, control, german, history);
  if (control.performanceStatusVisible) {
    const texts = control.performanceStatusElements?.filter(panel => panel.visible !== false)
      .map(panel => panel.text?.getText(locale)).filter(Boolean);
    if (texts?.length) html.push('<div role="status" style="margin-top:auto;background:#edf1f4;padding:5px">',
      escapeHtml(texts.join(" · ")), "</div>");
  }
  html.push("</div>");
  return true;
}

function appendTimerArchiveActions(html: string[], control: HmiOnlineTableControl | HmiPerformanceGanttControl, context: HmiHtmlConvertContext): void {
  const culture = context.options.cultureLcid;
  const history = context.options.performanceHistory;
  const table = control as PerformanceViewSelection;
  const timers = "timeRanges" in control && Array.isArray(control.timeRanges) && control.timeRanges.length;
  if (history && (timers || table.numericSources?.length)) {
    html.push('<div style="display:flex;align-items:center;gap:6px;flex:none;padding:4px 6px;flex-wrap:wrap">',
      '<button type="button" data-trend-backup="24">', culture === 1031 ? "Archiv laden…" : "Attach archive…", '</button>');
    if (history.attached) html.push('<button type="button" data-trend-backup="25">',
      culture === 1031 ? "Archiv entfernen…" : "Detach archive…", '</button>',
      '<span data-performance-range-preview>', !timers ? "" : culture === 1031
        ? "Archivvorschau · nur Zeitgeber mit offenen Grenzen · relative Zeiträume ab Archivende"
        : "Archive preview · timers with exclusive limits only · relative periods anchored at archive end", '</span>');
    html.push('</div>');
    if (!history.attached || !table.numericSources?.length) return;
    const german = culture === 1031;
    const format = new Intl.NumberFormat(german ? "de-DE" : "en-US", {maximumSignificantDigits: 10});
    const number = (value?: number) => value === undefined ? "—" : format.format(value);
    const rows: string[] = [];
    for (const frame of table.timeframes ?? []) {
      if (frame.visible === false) continue;
      const range = history.window(frame);
      if (!range) continue;
      for (const unit of table.equipment ?? []) {
        if (unit.visible === false) continue;
        for (const operand of table.operands ?? []) {
          if (operand.visible === false) continue;
          const matches = table.numericSources.filter(s => s.equipment === unit.name && s.name === operand.name);
          if (matches.length !== 1) continue;
          const samples = history.sources(matches[0]!.source, range);
          if (samples.length !== 1) continue;
          const sample = samples[0]!;
          const label = [frame.name, unit.displayName || unit.name, operand.displayName || operand.name].filter(Boolean).join(" · ");
          const values = [label, number(sample.latest), number(sample.minimum), number(sample.maximum),
            String(sample.good), String(sample.bad), new Date(sample.to).toISOString(), sample.source];
          rows.push('<tr data-performance-sample>', ...values.map(value =>
            '<td style="padding:3px 6px;white-space:nowrap">' + escapeHtml(value) + '</td>'), '</tr>');
        }
      }
    }
    const headings = german ? ["Messreihe","Letzter Wert","Min.","Max.","Gültig","Ungültig","Zeit (UTC)","Quelle"]
      : ["Series","Last value","Min.","Max.","Valid","Invalid","Time (UTC)","Source"];
    html.push('<details data-performance-samples style="flex:none;max-height:40%;overflow:auto;background:#edf1f4;color:#192830;padding:4px 6px">',
      '<summary style="cursor:pointer">', german ? "Rohwerte aus dem Archiv" : "Raw archive samples", ' (', String(rows.length), ')</summary>',
      rows.length ? '<table><thead><tr>' + headings.map(h => '<th>' + h + '</th>').join("") + '</tr></thead><tbody>' +
        rows.join("") + '</tbody></table>' : (german ? "Keine eindeutigen Messreihen im Zeitraum" : "No unique series in this period"), '</details>');
  }
}

function appendOnlineTableControl(html: string[], control: HmiOnlineTableControl, context: HmiHtmlConvertContext): void {
  const culture = context.options.cultureLcid;
  const flag = (property: HmiProperty<boolean> | undefined) => resolveStaticValue(property, context, tryConvertFaceplateBooleanValue);
  const rows = context.options.onlineTableRows?.(control);
  const editing = control.toolbarButtons.some(button => button.editing === true);
  const showRowLabels = rows !== undefined && flag(control.showRowLabels) === true;
  const times = control.columns.filter(column => column.isTimeColumn);
  const valuesByTime = new Map<string | undefined, HmiOnlineTableColumn[]>();
  for (const column of control.columns.filter(column => !column.isTimeColumn)) {
    const values = valuesByTime.get(column.timeColumnName);
    if (values) values.push(column);
    else valuesByTime.set(column.timeColumnName, [column]);
  }
  const knownTimes = new Set(times.map(time => time.name));
  const columns = times.flatMap(time => [time, ...(valuesByTime.get(time.name) ?? [])]);
  for (const [name, values] of valuesByTime) {
    if (!knownTimes.has(name)) columns.push(...values);
  }
  const visible = [...new Set(control.groupValueColumnsByTime ? columns : control.columns)]
    .filter(column => flag(column.visible) !== false);
  const sortColumns = onlineTableSortColumns(control);
  const showSortIcon = flag(control.showSortIcon);
  const showSortIndex = flag(control.showSortIndex);
  const sortTrigger = resolveStaticValue(control.columnHeaderSortTrigger, context, tryConvertFaceplateInt32Value);
  const showHeaders = flag(control.showColumnHeaders) !== false;
  const sortable = (sortTrigger === 1 || sortTrigger === 2) && showHeaders && rows !== undefined && rows.length > 0;
  const rankColumns = sortable ? [...new Set([...visible, ...sortColumns.map(entry => entry.column)])].filter(column => !!column.name) : [];
  const ranks = rows && rankColumns.length ? onlineTableSortRanks(rows, rankColumns) : undefined;
  const alternateRows = flag(control.useAlternatingRowColors) === true;
  const showToolbar = flag(control.showToolbar) === true;
  const toolbarAlignment = resolveStaticValue(control.toolbarAlignment, context, tryConvertFaceplateInt32Value);
  const sideToolbar = showToolbar && (toolbarAlignment === 2 || toolbarAlignment === 3);
  const toolbarAfterTable = toolbarAlignment === 1 || toolbarAlignment === 3;
  const toolbarButtons = showToolbar
    ? control.toolbarButtons.filter(button => flag(button.visible) !== false)
    : [];
  const canExportButton = (button: HmiOnlineTableToolbarButton) =>
    button.exportsData === true && flag(button.enabled) !== false && flag(button.active) !== false;
  const canExport = rows !== undefined && rows.length > 0 && visible.length > 0 && toolbarButtons.some(canExportButton);
  const exportSelection = canExport &&
    resolveStaticValue(control.exportSelection, context, tryConvertFaceplateInt32Value) === 1;
  const showStatusBar = flag(control.showStatusBar) === true;
  const statusPanels = showStatusBar ? control.statusBarPanels.filter(panel => flag(panel.visible) !== false) : [];
  const trackStatusCell = statusPanels.some(panel => panel.kind === "SelectedRow" || panel.kind === "SelectedColumn");
  const columnLabel = (column: HmiOnlineTableColumn) => {
    const text = column.caption?.getText(culture);
    return text?.trim() ? text : column.name;
  };

  const content = ["flex:1 1 auto;min-height:0;min-width:0;overflow:auto;"];
  appendColorStyle(content, "background-color", control.contentBackgroundColor);
  appendColorStyle(content, "color", control.contentForegroundColor);
  if (control.contentFont) appendFont(content, control.contentFont.getForCulture(culture));
  if (ranks && alternateRows) {
    appendColorStyle(content, "--online-table-stripe-bg", control.alternatingRowBackgroundColor);
    appendColorStyle(content, "--online-table-stripe-fg", control.alternatingRowForegroundColor);
  }
  const header = ["padding:2px 4px;white-space:nowrap;"];
  appendColorStyle(header, "background-color", control.headerBackgroundColor);
  appendColorStyle(header, "color", control.headerForegroundColor);
  if (control.headerBorderColor) {
    header.push("border:1px solid;");
    appendColorStyle(header, "border-color", control.headerBorderColor);
  }
  if (control.headerFont) appendFont(header, control.headerFont.getForCulture(culture));
  const alignment = getStaticValue(control.columnHeaderAlignment);
  if (alignment !== undefined) header.push(`text-align:${horizontalAlignmentToCss(alignment)};`);

  html.push("<div");
  appendCommonAttributes(html, control, context, true, "display:flex;flex-direction:column;overflow:hidden;");
  if (trackStatusCell) html.push(" data-online-table-status-root");
  if (canExport) {
    appendAttribute(html, "data-online-table-headings", JSON.stringify(visible.map(columnLabel)));
    appendAttribute(html, "data-online-table-name", control.name);
    appendAttribute(html, "data-export-file-name", control.exportFileName);
    appendStaticBooleanValueAttribute(html, "data-export-show-dialog", control.exportShowDialog);
    appendStaticBooleanValueAttribute(html, "data-export-file-name-changeable", control.exportFileNameChangeable);
  }
  html.push(">");
  appendTimerArchiveActions(html, control, context);
  appendPerformanceSelection(html, control, culture);
  if (flag(control.showTitle) === true)
    html.push('<div data-online-table-title style="flex:none;padding:2px 4px;">',
      escapeHtml(control.caption?.getText(culture) ?? control.name ?? ""), "</div>");
  const appendToolbar = () => {
    if (!showToolbar) return;
    const style = ["flex:none;display:flex;overflow:auto;"];
    if (sideToolbar) style.push("flex-direction:column;max-width:100%;");
    if (flag(control.useToolbarBackgroundColor)) appendColorStyle(style, "background-color", control.toolbarBackgroundColor);
    const buttonSize = resolveStaticValue(control.toolbarButtonSize, context, tryConvertFaceplateInt32Value);
    const size = buttonSize !== undefined && buttonSize >= 0 && buttonSize <= 280 ? Math.max(28, buttonSize) : undefined;
    const buttonStyle = size === undefined ? undefined : `flex:none;min-width:${toCss(size)}px;min-height:${toCss(size)}px;`;
    html.push('<div role="toolbar" aria-label="Online table"');
    if (sideToolbar) appendAttribute(html, "aria-orientation", "vertical");
    appendAttribute(html, "style", style.join(""));
    html.push(">");
    for (const button of toolbarButtons) {
      if (flag(button.beginGroup) === true)
        html.push(sideToolbar
          ? '<span role="separator" style="flex:none;border-block-start:1px solid;margin-block:3px;"></span>'
          : '<span role="separator" style="border-inline-start:1px solid;margin-inline:3px;"></span>');
      const exportButton = canExport && canExportButton(button);
      html.push('<button type="button"');
      if (exportButton) html.push(" data-online-table-export");
      const print = button.printsView === true && flag(button.enabled) !== false && flag(button.active) !== false;
      if (print) appendAttribute(html, "data-control-print", "true");
      const performancePrint = button.sourceId === 4 && appendPerformancePrint(html, control);
      if (!performancePrint && !print && (!exportButton || exportSelection)) html.push(" disabled");
      appendAttribute(html, "data-command", button.name);
      appendAttribute(html, "style", buttonStyle);
      const label = button.text?.getText(culture);
      const icon = !label?.trim() && control.sourceProperties["WinCC.OleControl.XmlRoot"] === "CCAxPerformanceTableControl"
        ? performanceToolbarIcon(button.sourceId, button.name, culture) : undefined;
      if (icon) appendAttribute(html, "aria-label", icon.label);
      if (flag(control.showToolbarTooltips) !== false)
        appendAttribute(html, "title", button.tooltip?.getText(culture)?.trim() || icon?.label);
      html.push(">", icon?.svg ?? escapeHtml(label?.trim() ? label : (button.name ?? "")), "</button>");
    }
    html.push("</div>");
  };

  if (sideToolbar) html.push('<div style="display:flex;flex:1 1 auto;min-height:0;min-width:0;">');
  if (!toolbarAfterTable) appendToolbar();
  html.push("<div");
  appendAttribute(html, "style", content.join(""));
  if (ranks) {
    appendAttribute(html, "data-online-table-sort-trigger", String(sortTrigger));
    appendAttribute(html, "data-online-table-sort-sequence",
      resolveStaticValue(control.columnSortSequence, context, tryConvertFaceplateInt32Value) === 1 ? "1" : "0");
    appendAttribute(html, "data-online-table-sort-icon-visible", String(showSortIcon === true));
    appendAttribute(html, "data-online-table-sort-index-visible", String(showSortIndex === true));
    appendAttribute(html, "data-online-table-sort-order",
      JSON.stringify(sortColumns.map(entry => [rankColumns.indexOf(entry.column), entry.descending ? 2 : 1])));
  }
  html.push('><table style="border-collapse:collapse;min-width:100%;">');
  if (visible.length > 0 && showHeaders) {
    html.push("<thead><tr>");
    if (showRowLabels) html.push('<th scope="col" aria-label="Row"></th>');
    if (exportSelection) html.push('<th scope="col" aria-label="Export selection"></th>');
    for (const column of visible) {
      const label = columnLabel(column);
      const style = [...header];
      const width = getStaticValue(column.width);
      if (width !== undefined && width > 0 && Number.isFinite(width)) style.push(`width:${toCss(width)}px;`);
      html.push('<th scope="col"');
      appendAttribute(html, "style", style.join(""));
      appendAttribute(html, "data-column-name", column.name);
      appendAttribute(html, "data-time-column", column.timeColumnName);
      appendAttribute(html, "data-source-name", column.dataSourceName);
      appendAttribute(html, "aria-label", label);
      const rankColumn = rankColumns.indexOf(column);
      if (rankColumn >= 0) appendAttribute(html, "data-online-table-sort", String(rankColumn));
      const sorted = sortColumns.find(entry => entry.column === column);
      if (sorted && sorted === sortColumns[0])
        appendAttribute(html, "aria-sort", sorted.descending ? "descending" : "ascending");
      html.push(">");
      if (rankColumn >= 0) {
        html.push('<button type="button"');
        appendAttribute(html, "aria-label", label);
        html.push(">");
      }
      if (flag(column.hideTitleText) !== true) html.push(escapeHtml(label ?? ""));
      if (sorted && showSortIcon)
        html.push('<span aria-hidden="true" data-online-table-sort-icon style="margin-inline-start:.3em;">',
          sorted.descending ? "&#8595;" : "&#8593;", "</span>");
      if (sorted && showSortIndex)
        html.push('<span data-online-table-sort-index style="margin-inline-start:.3em;">', String(sorted.index), "</span>");
      if (rankColumn >= 0) html.push("</button>");
      html.push("</th>");
    }
    html.push("</tr></thead>");
  }
  if (rows?.length && visible.length > 0) {
    const useColumnBackground = flag(control.useColumnBackgroundColors) === true;
    const useColumnForeground = flag(control.useColumnForegroundColors) === true;
    const grid = ["padding:2px 4px;white-space:nowrap;"];
    const gridWidth = Math.max(0, resolveStaticValue(control.gridLineWidth, context, tryConvertFaceplateInt32Value) ?? 1);
    if (gridWidth > 0) {
      if (flag(control.showHorizontalGridLines)) grid.push(`border-bottom:${toCss(gridWidth)}px solid;`);
      if (flag(control.showVerticalGridLines)) grid.push(`border-right:${toCss(gridWidth)}px solid;`);
      appendColorStyle(grid, "border-color", control.gridLineColor);
    }

    html.push("<tbody>");
    const selectedIds = control.selectedId && context.options.archiveSelection?.(control);
    for (const [index, { row, originalIndex }] of sortOnlineTableRows(rows, sortColumns).entries()) {
      html.push("<tr");
      const rowId = row.get("ID");
      if (control.selectedId && typeof rowId === "number" && Number.isSafeInteger(rowId)) {
        const selected = selectedIds?.has(rowId) ?? rowId === getStaticValue(control.selectedId);
        appendAttribute(html, "data-archive-id", String(rowId));
        appendAttribute(html, "aria-selected", String(selected));
        const style = ["cursor:pointer;"];
        if (selected) {
          appendColorStyle(style, "background-color", control.selectedRowColor);
          appendColorStyle(style, "color", control.selectedRowForegroundColor);
        }
        appendAttribute(html, "style", style.join(""));
      }
      if (ranks) {
        appendAttribute(html, "data-online-table-row-order", String(originalIndex));
        appendAttribute(html, "data-online-table-ranks", ranks.map(rank => rank[originalIndex]).join(","));
      }
      html.push(">");
      if (showRowLabels) {
        html.push('<th scope="row"');
        appendAttribute(html, "style", header.join(""));
        html.push(">", String(index + 1), "</th>");
      }
      if (exportSelection)
        html.push(`<td data-online-table-selection><input type="checkbox" aria-label="Select row ${index + 1}"></td>`);
      for (const [columnIndex, column] of visible.entries()) {
        const cell = column.name ? row.get(column.name) : undefined;
        const value = cell instanceof HmiOnlineTableCellValue ? cell.value : cell;
        const colors = getOnlineTableCellColors(column, value, cell instanceof HmiOnlineTableCellValue && cell.isUncertain);
        const alternate = alternateRows && index % 2 === 1;
        const style = [...grid];
        const background = colors?.backgroundColor ?? (useColumnBackground ? column.backgroundColor : undefined) ??
          (!ranks && alternate ? control.alternatingRowBackgroundColor : undefined);
        const foreground = colors?.foregroundColor ?? (useColumnForeground ? column.foregroundColor : undefined) ??
          (!ranks && alternate ? control.alternatingRowForegroundColor : undefined);
        appendColorStyle(style, "background-color", background);
        appendColorStyle(style, "color", foreground);
        if (ranks && alternateRows && getStaticValue(background) === undefined)
          style.push("background-color:var(--online-table-row-bg,transparent);");
        if (ranks && alternateRows && getStaticValue(foreground) === undefined)
          style.push("color:var(--online-table-row-fg,inherit);");
        const alignment = getStaticValue(column.alignment);
        if (alignment !== undefined) style.push(`text-align:${horizontalAlignmentToCss(alignment)};`);
        html.push("<td");
        if (editing && !column.isTimeColumn && flag(column.hideText) !== true) {
          html.push(' contenteditable="plaintext-only" spellcheck="false"');
          style.push("outline:1px dashed currentColor;outline-offset:-2px;cursor:text;");
        }
        if (trackStatusCell) {
          appendAttribute(html, "data-online-table-cell", String(columnIndex + 1));
          appendAttribute(html, "tabindex", index === 0 && columnIndex === 0 ? "0" : "-1");
        }
        appendAttribute(html, "style", style.join(""));
        html.push(">", flag(column.hideText) === true ? "" : escapeHtml(formatOnlineTableCell(column, value, context)), "</td>");
      }
      html.push("</tr>");
    }
    html.push("</tbody>");
  }
  html.push("</table></div>");
  if (toolbarAfterTable) appendToolbar();
  if (sideToolbar) html.push("</div>");
  if (showStatusBar) {
    const status = rows === undefined ? "Archive data not loaded" :
      rows.length === 0 ? "No archive rows" : rows.length === 1 ? "1 row" : `${rows.length} rows`;
    const statusStyle = ["flex:none;padding:2px 4px;"];
    if (flag(control.useStatusBarBackgroundColor)) appendColorStyle(statusStyle, "background-color", control.statusBarBackgroundColor);
    appendColorStyle(statusStyle, "color", control.statusBarForegroundColor);
    if (control.statusBarFont) appendFont(statusStyle, control.statusBarFont.getForCulture(culture));
    html.push('<div role="status"');
    if (control.statusBarPanels.length > 0) {
      statusStyle.push("display:flex;gap:.6em;overflow:auto;white-space:nowrap;");
      appendAttribute(html, "aria-live", "off");
    }
    appendAttribute(html, "style", statusStyle.join(""));
    html.push(">");
    if (!control.statusBarPanels.length) html.push(status);
    for (const panel of statusPanels) {
      html.push("<span");
      appendAttribute(html, "data-online-table-status", panel.kind);
      appendAttribute(html, "data-status-name", panel.name);
      if (flag(control.showStatusBarTooltips) !== false)
        appendAttribute(html, "title", panel.tooltip?.getText(culture));
      const width = resolveStaticValue(panel.width, context, tryConvertFaceplateInt32Value);
      if (flag(panel.autoSize) === false && width !== undefined && width > 0)
        appendAttribute(html, "style", `flex:none;width:${toCss(width)}px;overflow:hidden;text-overflow:ellipsis;`);
      html.push(">");
      switch (panel.kind) {
        case "Date": html.push('<hmi-online-table-clock part-type="date"></hmi-online-table-clock>'); break;
        case "Time": html.push('<hmi-online-table-clock part-type="time"></hmi-online-table-clock>'); break;
        case "SelectedRow": html.push("Row —"); break;
        case "SelectedColumn": html.push("Column —"); break;
        case "ConnectionState": html.push(status); break;
        case "QueryError": if (!rows?.length) html.push(status); break;
        case "TimeBase": html.push("UTC"); break;
        case "Text": {
          const live = performancePanels(control).find(element => element.name === panel.name);
          html.push(escapeHtml((live?.text ?? panel.text)?.getText(culture) ?? ""));
          break;
        }
      }
      html.push("</span>");
    }
    html.push("</div>");
  }
  html.push("</div>");
}

export function onlineTableSortColumns(control: HmiOnlineTableControl) {
  return control.columns.flatMap(column => {
    const direction = getStaticValue(column.sortDirection), index = getStaticValue(column.sortIndex);
    return column.name && (direction === 1 || direction === 2) && index !== undefined && index > 0
      ? [{ column, name: column.name, descending: direction === 2, index }] : [];
  }).sort((left, right) => left.index - right.index);
}

export function sortOnlineTableRows(rows: ReadonlyArray<ReadonlyMap<string, unknown>>,
  columns: readonly { name: string; descending: boolean }[]) {
  const indexed = rows.map((row, originalIndex) => ({ row, originalIndex }));
  if (!columns.length) return indexed;
  return indexed.sort((first, second) => {
    for (const column of columns) {
      const difference = compareOnlineTableSortKeys(onlineTableSortKey(first.row.get(column.name)),
        onlineTableSortKey(second.row.get(column.name)), column.descending);
      if (difference) return difference;
    }
    return 0;
  });
}

function onlineTableSortRanks(rows: ReadonlyArray<ReadonlyMap<string, unknown>>, columns: readonly HmiOnlineTableColumn[]): number[][] {
  return columns.map(column => {
    const rankByRow = Array<number>(rows.length).fill(0);
    const ordered = rows.map((row, index) => ({ key: onlineTableSortKey(row.get(column.name!)), index }))
      .sort((left, right) => compareOnlineTableSortKeys(left.key, right.key, false));
    let rank = 0;
    let previous: ReturnType<typeof onlineTableSortKey>;
    for (const { key, index } of ordered) {
      if (key === undefined) break;
      if (compareOnlineTableSortKeys(previous, key, false) !== 0) rank++;
      rankByRow[index] = rank;
      previous = key;
    }
    return rankByRow;
  });
}

function compareOnlineTableSortKeys(left: ReturnType<typeof onlineTableSortKey>,
  right: ReturnType<typeof onlineTableSortKey>, descending: boolean): number {
  if (left === undefined || right === undefined) return left === right ? 0 : left === undefined ? 1 : -1;
  if (descending) [left, right] = [right, left];
  const kind = { number: 1, string: 2, boolean: 3 } as const;
  const leftKind = typeof left as keyof typeof kind, rightKind = typeof right as keyof typeof kind;
  if (leftKind !== rightKind) return kind[leftKind] - kind[rightKind];
  return left === right ? 0 : left < right ? -1 : 1;
}

function onlineTableSortKey(cell: unknown): number | string | boolean | undefined {
  const value = cell instanceof HmiOnlineTableCellValue ? cell.value : cell;
  if (typeof value === "string" || typeof value === "boolean") return value;
  const number = value instanceof Date ? value.getTime() :
    typeof value === "number" || typeof value === "bigint" ? Number(value) : NaN;
  return Number.isFinite(number) ? number : undefined;
}

function getOnlineTableCellColors(column: HmiOnlineTableColumn, value: unknown, uncertain: boolean) {
  if (column.isTimeColumn || !column.colorRules?.length) return undefined;
  if (typeof value === "string" && uncertain)
    return column.colorRules.find(rule => rule.enabled && rule.condition === "uncertainText");
  if (typeof value !== "number" && typeof value !== "bigint") return undefined;
  const number = Number(value);
  if (!Number.isFinite(number)) return undefined;
  return column.colorRules.find(rule => rule.enabled && rule.limit !== undefined && Number.isFinite(rule.limit) &&
    (rule.condition === "belowLimit" && number < rule.limit || rule.condition === "aboveLimit" && number > rule.limit));
}

function formatOnlineTableCell(column: HmiOnlineTableColumn, value: unknown, context: HmiHtmlConvertContext): string {
  if (column.isTimeColumn && value instanceof Date && Number.isFinite(value.getTime())) {
    const showDate = resolveStaticValue(column.showDate, context, tryConvertFaceplateBooleanValue) !== false;
    return formatOnlineTableTimestamp(column, value, showDate);
  }
  if (typeof value === "string" || typeof value === "boolean") return String(value);
  if (typeof value !== "bigint" && !(typeof value === "number" && Number.isFinite(value))) return "";
  if (column.isTimeColumn) return String(value);

  const automatic = resolveStaticValue(column.autoDecimalPlaces, context, tryConvertFaceplateBooleanValue) !== false;
  const exponential = resolveStaticValue(column.exponentialFormat, context, tryConvertFaceplateBooleanValue) === true;
  const places = getStaticValue(column.decimalPlaces);
  if (!automatic && places !== undefined && Number.isInteger(places) && places >= 0)
    return formatScaleLabel(value, Math.min(places, 12), exponential);
  if (!exponential) return String(value);

  const digits = typeof value === "bigint" ? String(value).replace(/^-|0+$/gu, "") :
    (value.toExponential().split("e")[0] ?? "").replace(/[-.]/gu, "");
  return formatScaleLabel(value, Math.max(0, digits.length - 1), true);
}

const onlineTableMonthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatOnlineTableTimestamp(column: HmiOnlineTableColumn, timestamp: Date, showDate: boolean): string {
  const iso = timestamp.toISOString();
  const timeSeparator = iso.indexOf("T");
  let date = iso.slice(0, timeSeparator);
  let time = iso.slice(timeSeparator + 1, -1);
  const datePattern = column.dateFormat?.trim();
  if (showDate && datePattern && /^(?:dd|MMM?|yyyy|yy)(?:[ ./,-]+(?:dd|MMM?|yyyy|yy))*$/u.test(datePattern)) {
    const year = date.slice(0, -6);
    const tokens: Record<string, string> = {
      yyyy: year, yy: year.slice(-2), MM: date.slice(-5, -3), dd: date.slice(-2),
      MMM: onlineTableMonthNames[timestamp.getUTCMonth()] ?? "",
    };
    date = datePattern.replace(/yyyy|yy|MMM|MM|dd/gu, token => tokens[token] ?? "");
  }
  const timePattern = column.timeFormat?.trim();
  if (timePattern && /^(?:HH|hh):mm:ss(?:\.ms)?(?: tt)?$/u.test(timePattern)) {
    const hour = timestamp.getUTCHours();
    const tokens: Record<string, string> = {
      HH: time.slice(0, 2), hh: String(hour % 12 || 12).padStart(2, "0"), mm: time.slice(3, 5),
      ss: time.slice(6, 8), ms: time.slice(9), tt: hour < 12 ? "AM" : "PM",
    };
    time = timePattern.replace(/HH|hh|mm|ss|ms|tt/gu, token => tokens[token] ?? "");
  }
  return showDate ? `${date} ${time} UTC` : `${time} UTC`;
}

function appendDataGridControl(html: string[], dataGridControl: HmiDataGridControl, context: HmiHtmlConvertContext): void {
  const showToolbar = getStaticValue(dataGridControl.showToolbar) === true;
  const showStatusBar = getStaticValue(dataGridControl.showStatusBar) === true;
  const showExportCsv = getStaticValue(dataGridControl.showExportCsv) === true;
  const showProperties = getStaticValue(dataGridControl.showProperties) === true;
  const absoluteMode = getStaticValue(dataGridControl.timePeriodAbsoluteMode) === true;

  html.push("<div");
  appendCommonAttributes(
    html,
    dataGridControl,
    context,
    true,
    "display: flex; flex-direction: column; overflow: hidden;",
  );
  appendAttribute(html, "data-show-toolbar", resolvePropertyPreview(dataGridControl.showToolbar));
  appendAttribute(html, "data-show-status-bar", resolvePropertyPreview(dataGridControl.showStatusBar));
  appendAttribute(html, "data-show-export-csv", resolvePropertyPreview(dataGridControl.showExportCsv));
  appendAttribute(html, "data-show-properties", resolvePropertyPreview(dataGridControl.showProperties));
  appendAttribute(html, "data-source-kind", resolvePropertyPreview(dataGridControl.dataSourceKind));
  appendAttribute(html, "data-source-kind-raw", dataGridControl.sourceDataSourceKind);
  appendAttribute(html, "data-source-name", resolvePropertyPreview(dataGridControl.dataSourceName));
  appendAttribute(html, "data-table-or-view", resolvePropertyPreview(dataGridControl.tableOrView));
  appendAttribute(html, "data-time-sort", resolvePropertyPreview(dataGridControl.timeSortDirection));
  appendAttribute(html, "data-time-sort-raw", dataGridControl.sourceTimeSortDirection);
  appendAttribute(html, "data-historian-interpolated", resolvePropertyPreview(dataGridControl.historianInterpolatedMode));
  appendAttribute(html, "data-historian-interval", resolvePropertyPreview(dataGridControl.historianInterpolationInterval));
  appendAttribute(html, "data-time-period-absolute", resolvePropertyPreview(dataGridControl.timePeriodAbsoluteMode));
  appendAttribute(html, "data-time-period-duration", resolvePropertyPreview(dataGridControl.timePeriodDuration));
  appendAttribute(html, "data-time-period-start", resolvePropertyPreview(dataGridControl.timePeriodStart));
  appendAttribute(html, "data-time-period-end", resolvePropertyPreview(dataGridControl.timePeriodEnd));
  html.push(">");

  if (showToolbar) {
    html.push("<div style=\"flex: 0 0 auto; border-bottom: 1px solid currentColor; padding: 2px 4px;\">Data grid");
    if (showExportCsv)
      html.push(" · Export CSV");
    if (showProperties)
      html.push(" · Properties");
    html.push("</div>");
  }

  html.push("<div style=\"flex: 0 0 auto; padding: 2px 4px;\">");
  if (absoluteMode) {
    html.push(
      "Time: ",
      escapeHtml(getStaticValue(dataGridControl.timePeriodStart) ?? ""),
      " – ",
      escapeHtml(getStaticValue(dataGridControl.timePeriodEnd) ?? ""),
    );
  } else {
    html.push("Duration: ", escapeHtml(getStaticValue(dataGridControl.timePeriodDuration) ?? ""));
  }
  html.push("</div><div style=\"flex: 1 1 auto; display: grid; place-items: center; overflow: hidden;\">");
  const dataSourceKind = getStaticValue(dataGridControl.dataSourceKind);
  const dataSourceName = getStaticValue(dataGridControl.dataSourceName);
  const tableOrView = getStaticValue(dataGridControl.tableOrView);
  if (dataSourceKind !== undefined || dataSourceName !== undefined || tableOrView !== undefined) {
    html.push(escapeHtml(dataSourceKind ?? "Data source"));
    if (dataSourceName !== undefined && dataSourceName.trim().length > 0)
      html.push(": ", escapeHtml(dataSourceName));
    if (tableOrView !== undefined && tableOrView.trim().length > 0)
      html.push(" · ", escapeHtml(tableOrView));
  } else {
    html.push("Data binding not decoded");
  }
  html.push("</div>");

  if (showStatusBar)
    html.push("<div style=\"flex: 0 0 auto; border-top: 1px solid currentColor; padding: 2px 4px;\">Status</div>");
  html.push("</div>");
}

async function appendDetailedParameterControl(html: string[], control: HmiDetailedParameterControl, context: HmiHtmlConvertContext, project: IHmiProject | undefined, signal?: AbortSignal): Promise<void> {
  html.push("<div");
  appendCommonAttributes(html, control, context, true, "display: flex; flex-direction: column; overflow: hidden;");
  appendAttribute(html, "data-parameter-set-type-fixed", resolvePropertyPreview(control.parameterSetTypeFixed));
  appendAttribute(html, "data-current-parameter-set-id", resolvePropertyPreview(control.currentParameterSetId));
  appendAttribute(html, "data-current-parameter-set-type-id", resolvePropertyPreview(control.currentParameterSetTypeId));
  appendAttribute(html, "data-hide-details", resolvePropertyPreview(control.hideDetails));
  appendParameterDefinitionAttributes(html, control);
  appendParameterBarAttributes(html, control);
  appendParameterHeaderAttributes(html, control);
  appendParameterGridAttributes(html, control);
  appendParameterSelectionAttributes(html, control);
  appendAttribute(html, "data-row-height", resolvePropertyPreview(control.rowHeight));
  appendAttribute(html, "data-cell-padding-left", resolvePropertyPreview(control.cellPaddingLeft));
  appendAttribute(html, "data-cell-padding-top", resolvePropertyPreview(control.cellPaddingTop));
  appendAttribute(html, "data-cell-padding-right", resolvePropertyPreview(control.cellPaddingRight));
  appendAttribute(html, "data-cell-padding-bottom", resolvePropertyPreview(control.cellPaddingBottom));
  appendAttribute(html, "data-edit-mode", resolvePropertyPreview(control.editMode));
  appendAttribute(html, "data-show-toolbar", resolvePropertyPreview(control.showToolbar));
  appendAttribute(html, "data-show-status-bar", resolvePropertyPreview(control.showStatusBar));
  html.push(">");
  appendParameterHeaderContentMetadata(html, control);
  appendGridColumnTextTrimmingMetadata(html, control.columnDefinitions.map(column => [column.name ?? column.key, column.headerTextTrimming, column.contentTextTrimming]));
  if (getStaticValue(control.showToolbar)) {
    const style = ["flex: 0 0 auto; padding: 2px 4px; border-bottom: 1px solid currentColor;"];
    appendParameterBarStyle(style, control.toolbarPaddingLeft, control.toolbarPaddingTop, control.toolbarPaddingRight, control.toolbarPaddingBottom);
    appendColorStyle(style, "background-color", control.toolbarBackgroundColor);
    appendColorStyle(style, "color", control.toolbarForegroundColor);
    if (control.toolbarFont !== undefined) appendFont(style, control.toolbarFont.getForCulture(context.options.cultureLcid));
    html.push('<div class="hmi-parameter-toolbar" role="toolbar" style="', style.join(""), '"');
    if (control.toolbarEnabled !== undefined) appendAttribute(html, "aria-disabled", getStaticValue(control.toolbarEnabled) ? "false" : "true");
    html.push('>Toolbar</div>');
  }
  html.push('<div class="hmi-parameter-selection" style="flex: 0 0 auto; padding: 2px 4px;"><div>',
    escapeHtml(getStaticValue(control.parameterSetTypeLabel)?.getText(context.options.cultureLcid) ?? "Parameter set type"));
  if (getStaticValue(control.parameterSetTypeFixed)) html.push(" · Fixed");
  if (control.currentParameterSetTypeId !== undefined)
    html.push(": ", String(getStaticValue(control.currentParameterSetTypeId)));
  html.push("</div><div>", escapeHtml(getStaticValue(control.parameterSetLabel)?.getText(context.options.cultureLcid) ?? "Parameter set"),
    "</div><div>", escapeHtml(getStaticValue(control.numberLabel)?.getText(context.options.cultureLcid) ?? "Number"));
  if (control.currentParameterSetId !== undefined) html.push(": ", String(getStaticValue(control.currentParameterSetId)));
  html.push("</div>");
  if (control.currentParameterSetId === undefined || control.currentParameterSetTypeId === undefined)
    html.push("<div>Parameter set selection not decoded</div>");
  html.push("</div>");
  if (!getStaticValue(control.hideDetails)) await appendParameterView(html, control, context, project, signal);
  if (getStaticValue(control.showStatusBar)) {
    const style = ["flex: 0 0 auto; padding: 2px 4px; border-top: 1px solid currentColor;"];
    appendParameterBarStyle(style, control.statusBarPaddingLeft, control.statusBarPaddingTop, control.statusBarPaddingRight, control.statusBarPaddingBottom);
    appendColorStyle(style, "background-color", control.statusBarBackgroundColor);
    appendColorStyle(style, "color", control.statusBarForegroundColor);
    if (control.statusBarFont !== undefined) appendFont(style, control.statusBarFont.getForCulture(context.options.cultureLcid));
    html.push('<div class="hmi-parameter-status-bar" role="status" style="', style.join(""), '"');
    if (control.statusBarEnabled !== undefined) appendAttribute(html, "aria-disabled", getStaticValue(control.statusBarEnabled) ? "false" : "true");
    html.push('>Status</div>');
  }
  html.push("</div>");
}

async function appendOverviewParameterControl(html: string[], control: HmiOverviewParameterControl, context: HmiHtmlConvertContext, project: IHmiProject | undefined, signal?: AbortSignal): Promise<void> {
  html.push("<div");
  appendCommonAttributes(html, control, context, true, "display: flex; flex-direction: column; overflow: hidden;");
  appendAttribute(html, "data-parameter-control-view", "overview");
  appendAttribute(html, "data-filter", resolvePropertyPreview(control.filter));
  appendParameterDefinitionAttributes(html, control);
  appendParameterBarAttributes(html, control);
  appendParameterHeaderAttributes(html, control);
  appendParameterGridAttributes(html, control);
  appendParameterSelectionAttributes(html, control);
  appendAttribute(html, "data-row-height", resolvePropertyPreview(control.rowHeight));
  appendAttribute(html, "data-cell-padding-left", resolvePropertyPreview(control.cellPaddingLeft));
  appendAttribute(html, "data-cell-padding-top", resolvePropertyPreview(control.cellPaddingTop));
  appendAttribute(html, "data-cell-padding-right", resolvePropertyPreview(control.cellPaddingRight));
  appendAttribute(html, "data-cell-padding-bottom", resolvePropertyPreview(control.cellPaddingBottom));
  appendAttribute(html, "data-edit-mode", resolvePropertyPreview(control.editMode));
  appendAttribute(html, "data-show-toolbar", resolvePropertyPreview(control.showToolbar));
  appendAttribute(html, "data-show-status-bar", resolvePropertyPreview(control.showStatusBar));
  html.push(">");
  appendParameterHeaderContentMetadata(html, control);
  appendGridColumnTextTrimmingMetadata(html, control.columnDefinitions.map(column => [column.name ?? column.key, column.headerTextTrimming, column.contentTextTrimming]));
  if (getStaticValue(control.showToolbar)) {
    const style = ["flex: 0 0 auto; padding: 2px 4px; border-bottom: 1px solid currentColor;"];
    appendParameterBarStyle(style, control.toolbarPaddingLeft, control.toolbarPaddingTop, control.toolbarPaddingRight, control.toolbarPaddingBottom);
    appendColorStyle(style, "background-color", control.toolbarBackgroundColor);
    appendColorStyle(style, "color", control.toolbarForegroundColor);
    if (control.toolbarFont !== undefined) appendFont(style, control.toolbarFont.getForCulture(context.options.cultureLcid));
    html.push('<div class="hmi-parameter-toolbar" role="toolbar" style="', style.join(""), '"');
    if (control.toolbarEnabled !== undefined) appendAttribute(html, "aria-disabled", getStaticValue(control.toolbarEnabled) ? "false" : "true");
    html.push('>Toolbar</div>');
  }
  if (control.filter !== undefined) html.push('<div class="hmi-parameter-filter">Filter: ', escapeHtml(getStaticValue(control.filter) ?? ""), "</div>");
  await appendParameterView(html, control, context, project, signal);
  if (getStaticValue(control.showStatusBar)) {
    const style = ["flex: 0 0 auto; padding: 2px 4px; border-top: 1px solid currentColor;"];
    appendParameterBarStyle(style, control.statusBarPaddingLeft, control.statusBarPaddingTop, control.statusBarPaddingRight, control.statusBarPaddingBottom);
    appendColorStyle(style, "background-color", control.statusBarBackgroundColor);
    appendColorStyle(style, "color", control.statusBarForegroundColor);
    if (control.statusBarFont !== undefined) appendFont(style, control.statusBarFont.getForCulture(context.options.cultureLcid));
    html.push('<div class="hmi-parameter-status-bar" role="status" style="', style.join(""), '"');
    if (control.statusBarEnabled !== undefined) appendAttribute(html, "aria-disabled", getStaticValue(control.statusBarEnabled) ? "false" : "true");
    html.push('>Status</div>');
  }
  html.push("</div>");
}

async function appendParameterView(html: string[], control: HmiParameterControlBase, context: HmiHtmlConvertContext, project: IHmiProject | undefined, signal?: AbortSignal): Promise<void> {
  appendParameterDefinitionPreview(html, control, context);
  const columns = control.columnDefinitions.filter(column => column.visible === undefined || getStaticValue(column.visible) === true);
  const style = ["flex: 1 1 auto; display: grid; place-items: center; overflow: hidden; border-top-style: solid; border-top-color: currentColor;"];
  if (columns.length > 0) style.push("display: block; overflow: auto;");
  const width = getStaticValue(control.gridLineWidth) ?? 1;
  let separatorWidth = Number.isFinite(width) && width >= 0 ? width : 1;
  if (control.gridLineVisibility !== undefined && getStaticValue(control.gridLineVisibility) !== 2) separatorWidth = 0;
  style.push(`border-top-width: ${toCss(separatorWidth)}px;`);
  appendParameterScrollStyle(style, "x", control.horizontalScrollBarVisibility);
  appendParameterScrollStyle(style, "y", control.verticalScrollBarVisibility);
  appendColorStyle(style, "background-color", control.contentBackgroundColor);
  appendColorStyle(style, "color", control.contentForegroundColor);
  appendColorStyle(style, "border-top-color", control.gridLineColor);
  html.push('<div class="hmi-parameter-details" style="', style.join(""), '\">');
  if (columns.length > 0) await appendParameterColumns(html, control, columns, context, project, signal);
  else html.push("Parameter data not loaded");
  appendParameterHeaderSelectionPreview(html, control, context);
  appendParameterSelectionPreview(html, control, context);
  html.push("</div>");
}

function appendParameterDefinitionAttributes(html: string[], control: HmiParameterControlBase): void {
  appendAttribute(html, "data-default-parameter-set-type-reference-key", control.defaultParameterSetTypeReferenceKey, true);
  appendAttribute(html, "data-default-parameter-set-type-source-id", control.defaultParameterSetTypeReference?.sourceId);
  appendAttribute(html, "data-default-parameter-set-type-name", control.defaultParameterSetTypeReference?.name, true);
  if (control.defaultParameterSetType !== undefined)
    appendAttribute(html, "data-default-parameter-set-type-field-count", String(control.defaultParameterSetType.parameters.length));
}

function appendParameterDefinitionPreview(html: string[], control: HmiParameterControlBase, context: HmiHtmlConvertContext): void {
  const definition = control.defaultParameterSetType;
  if (definition === undefined) return;
  html.push('<details class="hmi-parameter-definition-preview"><summary>Configured parameter set type: ', escapeHtml((definition.displayName?.getText(context.options.cultureLcid) ?? definition.name) ?? ""), '</summary>',
    new HmiRecipeToHtmlConverter().convertFragment(definition, context.options.cultureLcid), '</details>');
}

function appendParameterBarAttributes(html: string[], control: HmiParameterControlBase): void {
  appendAttribute(html, "data-toolbar-enabled", resolvePropertyPreview(control.toolbarEnabled));
  appendAttribute(html, "data-toolbar-show-tooltips", resolvePropertyPreview(control.toolbarShowToolTips));
  appendAttribute(html, "data-toolbar-padding-left", resolvePropertyPreview(control.toolbarPaddingLeft));
  appendAttribute(html, "data-toolbar-padding-top", resolvePropertyPreview(control.toolbarPaddingTop));
  appendAttribute(html, "data-toolbar-padding-right", resolvePropertyPreview(control.toolbarPaddingRight));
  appendAttribute(html, "data-toolbar-padding-bottom", resolvePropertyPreview(control.toolbarPaddingBottom));
  appendAttribute(html, "data-status-bar-enabled", resolvePropertyPreview(control.statusBarEnabled));
  appendAttribute(html, "data-status-bar-show-tooltips", resolvePropertyPreview(control.statusBarShowToolTips));
  appendAttribute(html, "data-status-bar-padding-left", resolvePropertyPreview(control.statusBarPaddingLeft));
  appendAttribute(html, "data-status-bar-padding-top", resolvePropertyPreview(control.statusBarPaddingTop));
  appendAttribute(html, "data-status-bar-padding-right", resolvePropertyPreview(control.statusBarPaddingRight));
  appendAttribute(html, "data-status-bar-padding-bottom", resolvePropertyPreview(control.statusBarPaddingBottom));
}

function appendParameterBarStyle(style: string[], left: HmiProperty<number> | undefined, top: HmiProperty<number> | undefined,
  right: HmiProperty<number> | undefined, bottom: HmiProperty<number> | undefined): void {
  const appendPadding = (side: string, property: HmiProperty<number> | undefined): void => {
    const value = getStaticValue(property);
    if (typeof value === "number" && Number.isFinite(value) && value >= 0) style.push(`padding-${side}: ${toCss(value)}px;`);
  };
  appendPadding("left", left); appendPadding("top", top); appendPadding("right", right); appendPadding("bottom", bottom);
}

function appendParameterHeaderAttributes(html: string[], control: HmiParameterControlBase): void {
  appendAttribute(html, "data-allow-column-reorder", resolvePropertyPreview(control.allowColumnReorder));
  appendAttribute(html, "data-allow-column-resize", resolvePropertyPreview(control.allowColumnResize));
  appendAttribute(html, "data-column-header-type", resolvePropertyPreview(control.columnHeaderType));
  appendAttribute(html, "data-row-header-type", resolvePropertyPreview(control.rowHeaderType));
  appendAttribute(html, "data-header-selection-background-color", resolvePropertyPreview(control.headerSelectionBackgroundColor));
  appendAttribute(html, "data-header-selection-foreground-color", resolvePropertyPreview(control.headerSelectionForegroundColor));
}

function appendParameterHeaderSelectionPreview(html: string[], control: HmiParameterControlBase, context: HmiHtmlConvertContext): void {
  if (control.headerSelectionBackgroundColor === undefined && control.headerSelectionForegroundColor === undefined) return;
  const style = ["padding: 2px 4px; box-sizing: border-box;"];
  appendColorStyle(style, "background-color", control.headerSelectionBackgroundColor);
  appendColorStyle(style, "color", control.headerSelectionForegroundColor);
  if (control.headerFont !== undefined) appendFont(style, control.headerFont.getForCulture(context.options.cultureLcid));
  html.push('<div class="hmi-parameter-header-selection-preview" data-preview="appearance" style="', style.join(""), '">Header selection appearance preview</div>');
}

function appendParameterGridAttributes(html: string[], control: HmiParameterControlBase): void {
  appendAttribute(html, "data-allow-sort-by-column", resolvePropertyPreview(control.allowSortByColumn));
  appendAttribute(html, "data-allow-filter-by-column", resolvePropertyPreview(control.allowFilterByColumn));
  appendAttribute(html, "data-grid-line-visibility", resolvePropertyPreview(control.gridLineVisibility));
  appendAttribute(html, "data-grid-selection-mode", resolvePropertyPreview(control.gridSelectionMode));
  appendAttribute(html, "data-coloring-mode", resolvePropertyPreview(control.coloringMode));
  appendAttribute(html, "data-horizontal-scroll-bar-visibility", resolvePropertyPreview(control.horizontalScrollBarVisibility));
  appendAttribute(html, "data-vertical-scroll-bar-visibility", resolvePropertyPreview(control.verticalScrollBarVisibility));
}

function appendParameterScrollStyle(style: string[], axis: string, property: HmiProperty<number> | undefined): void {
  const mode = getStaticValue(property);
  const overflow = mode === 0 ? "auto" : mode === 1 ? "scroll" : mode === 2 ? "hidden" : undefined;
  if (overflow !== undefined) style.push(`overflow-${axis}: ${overflow};`);
}

function appendParameterSelectionAttributes(html: string[], control: HmiParameterControlBase): void {
  appendAttribute(html, "data-select-full-row", resolvePropertyPreview(control.selectFullRow));
  appendAttribute(html, "data-selection-background-color", resolvePropertyPreview(control.selectionBackgroundColor));
  appendAttribute(html, "data-selection-foreground-color", resolvePropertyPreview(control.selectionForegroundColor));
  appendAttribute(html, "data-selection-border-color", resolvePropertyPreview(control.selectionBorderColor));
  appendAttribute(html, "data-selection-border-width", resolvePropertyPreview(control.selectionBorderWidth));
}

function appendParameterSelectionPreview(html: string[], control: HmiParameterControlBase, context: HmiHtmlConvertContext): void {
  if (control.selectFullRow === undefined && control.selectionBackgroundColor === undefined && control.selectionForegroundColor === undefined &&
      control.selectionBorderColor === undefined && control.selectionBorderWidth === undefined) return;
  const style = ["padding: 2px 4px; box-sizing: border-box;"];
  appendColorStyle(style, "background-color", control.selectionBackgroundColor);
  appendColorStyle(style, "color", control.selectionForegroundColor);
  appendColorStyle(style, "border-color", control.selectionBorderColor);
  if (control.contentFont !== undefined) appendFont(style, control.contentFont.getForCulture(context.options.cultureLcid));
  const width = getStaticValue(control.selectionBorderWidth);
  if (typeof width === "number" && Number.isFinite(width) && width >= 0) style.push(`border-style: solid; border-width: ${toCss(width)}px;`);
  html.push('<div class="hmi-parameter-selection-preview" data-preview="appearance" style="', style.join(""), '">Selection appearance preview');
  if (control.selectFullRow !== undefined) html.push(getStaticValue(control.selectFullRow) ? " · Entire row" : " · Cell");
  html.push("</div>");
}

async function appendParameterColumns(html: string[], control: HmiParameterControlBase, columns: HmiParameterColumn[], context: HmiHtmlConvertContext, project: IHmiProject | undefined, signal?: AbortSignal): Promise<void> {
  html.push('<table class="hmi-parameter-table" style="width: 100%; table-layout: fixed; border-collapse: collapse;"><colgroup>');
  for (const column of columns) html.push('<col style="', createParameterColumnWidthStyle(column), '\">');
  const headerStyle = ["padding: 2px 4px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;"];
  appendColorStyle(headerStyle, "background-color", control.headerBackgroundColor);
  appendColorStyle(headerStyle, "color", control.headerForegroundColor);
  if (control.headerFont !== undefined) appendFont(headerStyle, control.headerFont.getForCulture(context.options.cultureLcid));
  html.push("</colgroup>");
  const columnHeaderType = getStaticValue(control.columnHeaderType);
  if (columnHeaderType !== 0) {
    html.push("<thead><tr>");
    for (const [index, column] of columns.entries()) {
      const separator: string[] = [];
      if (index < columns.length - 1 && control.headerBorderColor !== undefined) {
        const width = getStaticValue(control.gridLineWidth) ?? 1;
        separator.push(`border-right-style: solid;border-right-width: ${toCss(Number.isFinite(width) && width >= 0 ? width : 1)}px;`);
        appendColorStyle(separator, "border-right-color", control.headerBorderColor);
      }
      html.push('<th scope="col" style="', headerStyle.join(""), createParameterColumnWidthStyle(column), createParameterHeaderAlignmentStyle(column), separator.join(""), createGridHeaderTextTrimmingStyle(column.headerTextTrimming), '\"');
      appendAttribute(html, "data-header-content-spacing", resolvePropertyPreview(column.headerContentSpacing));
    appendAttribute(html, "data-header-graphic-stretch-mode", resolvePropertyPreview(column.headerGraphicStretchMode));
    appendAttribute(html, "data-header-content-mode", resolvePropertyPreview(column.headerContentMode));
      appendAttribute(html, "data-header-graphic-key", column.headerGraphicKey, true);
      appendAttribute(html, "data-column-name", column.name);
      appendAttribute(html, "data-column-key", column.key);
      appendAttribute(html, "data-enabled", resolvePropertyPreview(column.enabled));
      appendAttribute(html, "data-content-background-color", resolvePropertyPreview(column.backgroundColor));
      appendAttribute(html, "data-content-foreground-color", resolvePropertyPreview(column.foregroundColor));
      appendAttribute(html, "data-header-horizontal-alignment", resolvePropertyPreview(column.headerHorizontalAlignment));
      appendAttribute(html, "data-header-vertical-alignment", resolvePropertyPreview(column.headerVerticalAlignment));

      appendAttribute(html, "data-header-text-trimming", resolvePropertyPreview(column.headerTextTrimming));
      appendAttribute(html, "data-content-text-trimming", resolvePropertyPreview(column.contentTextTrimming));
      appendAttribute(html, "data-width", resolvePropertyPreview(column.width));
      appendAttribute(html, "data-minimum-width", resolvePropertyPreview(column.minimumWidth));
      appendAttribute(html, "data-maximum-width", resolvePropertyPreview(column.maximumWidth));
      appendAttribute(html, "data-allow-sort", resolvePropertyPreview(column.allowSort));
      appendAttribute(html, "data-sort-order", resolvePropertyPreview(column.sortOrder));
      appendAttribute(html, "data-sort-direction", resolvePropertyPreview(column.sortDirection));
      appendAttribute(html, "data-output-format", resolvePropertyPreview(column.outputFormat));
      const headingText = columnHeaderType === 1 ? String(index + 1) : column.headerText?.getText(context.options.cultureLcid) ?? column.name ?? column.key ?? "Column";
      html.push(">"); const mode = column.headerContentMode === undefined ? undefined : getStaticValue(column.headerContentMode) ?? 0;
      const graphicUri = columnHeaderType !== 1 && (mode === 0 || mode === 1 || mode === 3) ? await resolveImageUri(column.headerGraphic, project, signal, context.options.cultureLcid) : undefined;
      const useGraphic = columnHeaderType !== 1 && !!graphicUri?.trim() && (mode === 0 || mode === 1 || mode === 3);
      if (useGraphic) {
        const stretch = column.headerGraphicStretchMode === undefined ? undefined : getStaticValue(column.headerGraphicStretchMode) ?? 0;
        let style = "vertical-align: middle;";
        if (mode === 1 && column.headerContentSpacing !== undefined) style += `margin-inline-end: ${getStaticValue(column.headerContentSpacing) ?? 0}px;`;
        const width = mode === 1 ? "1.5em" : "100%";
        if (stretch === 4) {
          const cssUri = graphicUri!.replaceAll("\\", "\\\\").replaceAll('"', '\\"').replaceAll("\r", "\\d ").replaceAll("\n", "\\a ");
          style += `display: inline-block; width: ${width}; height: 1.5em; background-repeat: repeat; background-size: auto; background-image: url("${cssUri}");`;
          html.push('<span data-parameter-header-graphic="true"'); appendAttribute(html, "style", style); html.push("></span>");
        } else {
          const fit = stretch === 0 ? "none" : stretch === 1 ? "fill" : stretch === 2 ? "contain" : stretch === 3 ? "cover" : undefined;
          style += fit === undefined ? "max-width: 100%; max-height: 1.5em;" : `width: ${width}; height: 1.5em; object-fit: ${fit};${stretch === 0 ? " object-position: center;" : ""}`;
          html.push('<img data-parameter-header-graphic="true"'); appendAttribute(html, "src", graphicUri); appendAttribute(html, "style", style); html.push(' alt="">');
        }
      }
      const useText = columnHeaderType === 1 || (mode !== 3 && (mode !== 0 || !useGraphic));
      if (useText) appendGridHeaderText(html, headingText, column.headerTextTrimming);
      else if (!useGraphic && (column.headerGraphic !== undefined || column.headerGraphicKey !== undefined))
        html.push('<span data-parameter-header-graphic-unloaded="true">Graphic not loaded</span>'); html.push("</th>");
    }
    html.push("</tr></thead>");
  }
  html.push('<tbody><tr><td colspan="', String(columns.length), '\" style="text-align: center; padding: 2px 4px;', createParameterCellLayoutStyle(control, context), '">Parameter data not loaded</td></tr></tbody></table>');
}

function appendParameterHeaderContentMetadata(html: string[], control: HmiParameterControlBase): void {
  for (let index = 0; index < control.columnDefinitions.length; index++) {
    const column = control.columnDefinitions[index]!;
    if (column.headerContentMode === undefined && column.headerGraphicKey === undefined && column.headerGraphic === undefined && column.headerContentSpacing === undefined && column.headerGraphicStretchMode === undefined) continue;
    html.push("<div hidden data-parameter-column-header-definition");
    appendAttribute(html, "data-column-index", String(index));
    appendAttribute(html, "data-column-name", column.name, true); appendAttribute(html, "data-column-key", column.key, true);
    appendAttribute(html, "data-header-content-spacing", resolvePropertyPreview(column.headerContentSpacing));
    appendAttribute(html, "data-header-graphic-stretch-mode", resolvePropertyPreview(column.headerGraphicStretchMode));
    appendAttribute(html, "data-header-content-mode", resolvePropertyPreview(column.headerContentMode));
    appendAttribute(html, "data-header-graphic-key", column.headerGraphicKey, true);
    if (column.headerGraphic !== undefined) {
      appendAttribute(html, "data-header-graphic-id", column.headerGraphic.imageId, true);
      appendAttribute(html, "data-header-graphic-name", column.headerGraphic.imageName, true);
      appendAttribute(html, "data-header-graphic-uri", column.headerGraphic.uri, true);
      appendAttribute(html, "data-header-graphic-kind", HmiImageSourceKind[column.headerGraphic.kind]);
    }
    html.push("></div>");
  }
}

function createParameterCellLayoutStyle(control: HmiParameterControlBase, context: HmiHtmlConvertContext): string {
  const style: string[] = [];
  const appendDimension = (css: string, property: HmiProperty<number> | undefined) => {
    const value = getStaticValue(property);
    if (typeof value === "number" && Number.isFinite(value) && value >= 0) style.push(`${css}: ${toCss(value)}px;`);
  };
  if (getStaticValue(control.rowHeight) === 0) style.push("height: auto;");
  else appendDimension("height", control.rowHeight);
  if (control.contentFont !== undefined) appendFont(style, control.contentFont.getForCulture(context.options.cultureLcid));
  appendDimension("padding-left", control.cellPaddingLeft);
  appendDimension("padding-top", control.cellPaddingTop);
  appendDimension("padding-right", control.cellPaddingRight);
  appendDimension("padding-bottom", control.cellPaddingBottom);
  return style.join("");
}

function appendGridColumnTextTrimmingMetadata(html: string[], columns: Array<[string | undefined, HmiProperty<number> | undefined, HmiProperty<number> | undefined]>, columnSetName?: string): void {
  if (!columns.some(([, header, content]) => header !== undefined || content !== undefined)) return;
  html.push('<template class="hmi-grid-column-text-trimming"');
  appendAttribute(html, "data-column-set-name", columnSetName, true);
  html.push(">");
  columns.forEach(([name, header, content], index) => {
    html.push('<div');
    appendAttribute(html, "data-column-index", String(index));
    appendAttribute(html, "data-column-source-name", name, true);
    appendAttribute(html, "data-header-text-trimming", resolvePropertyPreview(header));
    appendAttribute(html, "data-content-text-trimming", resolvePropertyPreview(content));
    html.push('></div>');
  });
  html.push('</template>');
}

function createGridHeaderTextTrimmingStyle(trimming: HmiProperty<number> | undefined): string {
  const value = getStaticValue(trimming);
  return value === 0 ? "overflow: visible;text-overflow: clip;white-space: normal;"
    : value === 1 ? "overflow: hidden;text-overflow: ellipsis;white-space: nowrap;" : "";
}

function appendGridHeaderText(html: string[], text: string, trimming: HmiProperty<number> | undefined): void {
  const ellipsis = getStaticValue(trimming) === 1;
  if (ellipsis) html.push('<span style="display: block; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">');
  html.push(escapeHtml(text));
  if (ellipsis) html.push('</span>');
}

function createParameterHeaderAlignmentStyle(column: HmiParameterColumn): string {
  const style: string[] = [];
  const horizontal = getStaticValue(column.headerHorizontalAlignment);
  if (horizontal !== undefined) style.push(`text-align: ${horizontalAlignmentToCss(horizontal)};`);
  const vertical = getStaticValue(column.headerVerticalAlignment);
  if (vertical !== undefined && vertical !== HmiVerticalAlignment.Stretch)
    style.push(`vertical-align: ${vertical === HmiVerticalAlignment.Top ? "top" : vertical === HmiVerticalAlignment.Bottom ? "bottom" : "middle"};`);
  return style.join("");
}

function createParameterColumnWidthStyle(column: HmiParameterColumn): string {
  const dimension = (property: HmiProperty<number> | undefined): number | undefined => {
    const value = getStaticValue(property);
    return typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= 0xffffffff ? value : undefined;
  };
  const minimum = dimension(column.minimumWidth), maximum = dimension(column.maximumWidth);
  const validBounds = minimum === undefined || maximum === undefined || minimum <= maximum;
  const style: string[] = [];
  let width = dimension(column.width);
  if (width !== undefined) {
    if (validBounds) {
      if (minimum !== undefined && width < minimum) width = minimum;
      if (maximum !== undefined && width > maximum) width = maximum;
    }
    style.push(`width: ${width}px;`);
  }
  if (validBounds) {
    if (minimum !== undefined) style.push(`min-width: ${minimum}px;`);
    if (maximum !== undefined) style.push(`max-width: ${maximum}px;`);
  }
  return style.join("");
}

function appendHeaderBorderWidth(style: string[], property: HmiProperty<number> | undefined): void {
  const width = getStaticValue(property);
  if (width !== undefined && width >= 0 && Number.isFinite(width)) style.push(`border-width: ${toCss(width)}px;`);
}

function appendUserViewControl(html: string[], control: HmiUserViewControl, context: HmiHtmlConvertContext): void {
  const grid = [control.showGridLines !== undefined && getStaticValue(control.showGridLines) === false ? "border: 0;" : "border: 1px solid currentColor;"];
  appendColorStyle(grid, "border-color", control.gridLineColor);
  const header = [...grid];
  appendColorStyle(header, "background-color", control.headerBackgroundColor);
  appendColorStyle(header, "color", control.headerForegroundColor);
  appendColorStyle(header, "border-color", control.headerBorderColor);
  appendHeaderBorderWidth(header, control.headerBorderWidth);
  const radius=getStaticValue(control.headerCornerRadius);
  if(radius!==undefined&&Number.isFinite(radius)&&radius>=0)header.push(`border-radius: ${toCss(radius)}px;`);
  appendColorGradientStyle(header,createColorGradient({backgroundColor:control.headerBackgroundColor,firstGradientColor:control.headerFirstGradientColor,firstGradientOffset:control.headerFirstGradientOffset,middleGradientColor:control.headerMiddleGradientColor,secondGradientColor:control.headerSecondGradientColor,secondGradientOffset:control.headerSecondGradientOffset,useFirstGradient:control.useHeaderFirstGradient,useSecondGradient:control.useHeaderSecondGradient}));
  if (control.headerFont !== undefined) appendFont(header, control.headerFont.getForCulture(context.options.cultureLcid));
  const content: string[] = [];
  appendColorStyle(content, "background-color", control.contentBackgroundColor);
  appendColorStyle(content, "color", control.contentForegroundColor);
  if (control.contentFont !== undefined) appendFont(content, control.contentFont.getForCulture(context.options.cultureLcid));
  html.push("<div");
  appendCommonAttributes(html, control, context, true, "overflow: hidden;");
  appendAttribute(html, "data-header-border-width", resolvePropertyPreview(control.headerBorderWidth));
  appendAttribute(html, "data-header-border-background-color", resolvePropertyPreview(control.headerBorderBackgroundColor));
  appendAttribute(html, "data-header-corner-radius", resolvePropertyPreview(control.headerCornerRadius));
  appendAttribute(html, "data-header-back-fill-style", resolvePropertyPreview(control.headerBackFillStyle));
  appendAttribute(html, "data-header-edge-style", resolvePropertyPreview(control.headerEdgeStyle));
  appendAttribute(html, "data-header-first-gradient-color", resolvePropertyPreview(control.headerFirstGradientColor));
  appendAttribute(html, "data-header-middle-gradient-color", resolvePropertyPreview(control.headerMiddleGradientColor));
  appendAttribute(html, "data-header-second-gradient-color", resolvePropertyPreview(control.headerSecondGradientColor));
  appendAttribute(html, "data-header-first-gradient-offset", resolvePropertyPreview(control.headerFirstGradientOffset));
  appendAttribute(html, "data-header-second-gradient-offset", resolvePropertyPreview(control.headerSecondGradientOffset));
  appendAttribute(html, "data-use-header-first-gradient", resolvePropertyPreview(control.useHeaderFirstGradient));
  appendAttribute(html, "data-use-header-second-gradient", resolvePropertyPreview(control.useHeaderSecondGradient));
  appendAttribute(html, "data-header-font-reference-device-size", resolvePropertyPreview(control.headerFontReferenceDeviceSize));
  appendAttribute(html, "data-content-font-reference-device-size", resolvePropertyPreview(control.contentFontReferenceDeviceSize));
  appendAttribute(html, "data-show-grid-lines", resolvePropertyPreview(control.showGridLines));
  appendAttribute(html, "data-grid-line-color", resolvePropertyPreview(control.gridLineColor));
  appendAttribute(html, "data-alternating-row-background-color", resolvePropertyPreview(control.alternatingRowBackgroundColor));
  appendAttribute(html, "data-selection-background-color", resolvePropertyPreview(control.selectionBackgroundColor));
  appendAttribute(html, "data-selection-foreground-color", resolvePropertyPreview(control.selectionForegroundColor));
  if (control.configuredUsers && control.configuredGroups) {
    html.push(' data-hmi-user-view="true" role="region" aria-label="User view"><div style="overflow:auto;height:100%;">');
    const culture = context.options.cultureLcid;
    const labels = culture === 1031 ? ["Benutzer", "Gruppe", "Gruppen"] :
      culture === 2052 ? ["用户", "组", "用户组"] : ["User", "Group", "Groups"];
    const startTable = (titles: string[]) => {
      html.push('<table style="width:100%;border-collapse:collapse;', content.join(""), '"><thead><tr>');
      for (const title of titles) html.push('<th style="', header.join(""), 'padding:6px;">', title, '</th>');
      html.push('</tr></thead><tbody>');
    };
    startTable(labels.slice(0, 2));
    for (const user of control.configuredUsers) {
      html.push('<tr>');
      for (const text of [user.name, user.group])
        html.push('<td style="', grid.join(""), 'padding:6px;">', escapeHtml(text), '</td>');
      html.push('</tr>');
    }
    html.push('</tbody></table>');
    startTable(labels.slice(2));
    for (const group of control.configuredGroups)
      html.push('<tr><td style="', grid.join(""), 'padding:6px;">', escapeHtml(group), '</td></tr>');
    html.push('</tbody></table></div></div>');
    return;
  }
  html.push(' data-hmi-user-view="true" role="region" aria-label="User view"><table style="width: 100%; border-collapse: collapse;', content.join(""),
    '"><thead><tr><th style="', header.join(""), '">User view</th></tr></thead><tbody><tr><td style="', grid.join(""),
    'text-align: center;">User view data not loaded</td></tr></tbody></table>');
}

function appendStatusForceControl(html: string[], control: HmiStatusForceControl, context: HmiHtmlConvertContext): void {
  const grid = [control.showGridLines !== undefined && getStaticValue(control.showGridLines) === false ? "border: 0;" : "border: 1px solid currentColor;"];
  appendColorStyle(grid, "border-color", control.gridLineColor);
  const header = [...grid];
  appendColorStyle(header, "background-color", control.headerBackgroundColor);
  appendColorStyle(header, "color", control.headerForegroundColor);
  appendColorStyle(header, "border-color", control.headerBorderColor);
  appendHeaderBorderWidth(header, control.headerBorderWidth);
  const radius=getStaticValue(control.headerCornerRadius);
  if(radius!==undefined&&Number.isFinite(radius)&&radius>=0)header.push(`border-radius: ${toCss(radius)}px;`);
  appendColorGradientStyle(header,createColorGradient({backgroundColor:control.headerBackgroundColor,firstGradientColor:control.headerFirstGradientColor,firstGradientOffset:control.headerFirstGradientOffset,middleGradientColor:control.headerMiddleGradientColor,secondGradientColor:control.headerSecondGradientColor,secondGradientOffset:control.headerSecondGradientOffset,useFirstGradient:control.useHeaderFirstGradient,useSecondGradient:control.useHeaderSecondGradient}));
  if (control.headerFont !== undefined) appendFont(header, control.headerFont.getForCulture(context.options.cultureLcid));
  const content: string[] = [];
  appendColorStyle(content, "background-color", control.contentBackgroundColor);
  appendColorStyle(content, "color", control.contentForegroundColor);
  if (control.contentFont !== undefined) appendFont(content, control.contentFont.getForCulture(context.options.cultureLcid));
  html.push("<div");
  appendCommonAttributes(html, control, context, true, "overflow: hidden;");
  appendAttribute(html, "data-header-border-width", resolvePropertyPreview(control.headerBorderWidth));
  appendAttribute(html, "data-header-border-background-color", resolvePropertyPreview(control.headerBorderBackgroundColor));
  appendAttribute(html, "data-header-corner-radius", resolvePropertyPreview(control.headerCornerRadius));
  appendAttribute(html, "data-header-back-fill-style", resolvePropertyPreview(control.headerBackFillStyle));
  appendAttribute(html, "data-header-edge-style", resolvePropertyPreview(control.headerEdgeStyle));
  appendAttribute(html, "data-header-first-gradient-color", resolvePropertyPreview(control.headerFirstGradientColor));
  appendAttribute(html, "data-header-middle-gradient-color", resolvePropertyPreview(control.headerMiddleGradientColor));
  appendAttribute(html, "data-header-second-gradient-color", resolvePropertyPreview(control.headerSecondGradientColor));
  appendAttribute(html, "data-header-first-gradient-offset", resolvePropertyPreview(control.headerFirstGradientOffset));
  appendAttribute(html, "data-header-second-gradient-offset", resolvePropertyPreview(control.headerSecondGradientOffset));
  appendAttribute(html, "data-use-header-first-gradient", resolvePropertyPreview(control.useHeaderFirstGradient));
  appendAttribute(html, "data-use-header-second-gradient", resolvePropertyPreview(control.useHeaderSecondGradient));
  appendAttribute(html, "data-header-font-reference-device-size", resolvePropertyPreview(control.headerFontReferenceDeviceSize));
  appendAttribute(html, "data-content-font-reference-device-size", resolvePropertyPreview(control.contentFontReferenceDeviceSize));
  appendAttribute(html, "data-show-grid-lines", resolvePropertyPreview(control.showGridLines));
  appendAttribute(html, "data-grid-line-color", resolvePropertyPreview(control.gridLineColor));
  appendAttribute(html, "data-alternating-row-background-color", resolvePropertyPreview(control.alternatingRowBackgroundColor));
  appendAttribute(html, "data-selection-background-color", resolvePropertyPreview(control.selectionBackgroundColor));
  appendAttribute(html, "data-selection-foreground-color", resolvePropertyPreview(control.selectionForegroundColor));
  html.push(' role="region" aria-label="Status/force"><table style="width: 100%; border-collapse: collapse;', content.join(""),
    '"><thead><tr><th style="', header.join(""), '">Status/force</th></tr></thead><tbody><tr><td style="', grid.join(""),
    'text-align: center;">Status/force data not loaded</td></tr></tbody></table>');
  appendStatusForceButtonAppearance(html,control,context);
  html.push("</div>");
}

function appendStatusForceButtonAppearance(html:string[],control:HmiStatusForceControl,context:HmiHtmlConvertContext):void {
  if (![control.buttonBackgroundColor, control.buttonBorderBackgroundColor, control.buttonBorderColor, control.buttonFirstGradientColor, control.buttonMiddleGradientColor, control.buttonSecondGradientColor, control.buttonBorderWidth, control.buttonCornerRadius, control.buttonEdgeStyle, control.buttonBackFillStyle, control.buttonFirstGradientOffset, control.buttonSecondGradientOffset, control.useButtonFirstGradient, control.useButtonSecondGradient].some(value=>value!==undefined)) return;
  html.push('<div data-appearance-sample="button" data-preview="appearance"');
  appendAttribute(html,"data-button-background-color",resolvePropertyPreview(control.buttonBackgroundColor));
  appendAttribute(html,"data-button-border-background-color",resolvePropertyPreview(control.buttonBorderBackgroundColor));
  appendAttribute(html,"data-button-border-color",resolvePropertyPreview(control.buttonBorderColor));
  appendAttribute(html,"data-button-first-gradient-color",resolvePropertyPreview(control.buttonFirstGradientColor));
  appendAttribute(html,"data-button-middle-gradient-color",resolvePropertyPreview(control.buttonMiddleGradientColor));
  appendAttribute(html,"data-button-second-gradient-color",resolvePropertyPreview(control.buttonSecondGradientColor));
  appendAttribute(html,"data-button-border-width",resolvePropertyPreview(control.buttonBorderWidth));
  appendAttribute(html,"data-button-corner-radius",resolvePropertyPreview(control.buttonCornerRadius));
  appendAttribute(html,"data-button-edge-style",resolvePropertyPreview(control.buttonEdgeStyle));
  appendAttribute(html,"data-button-back-fill-style",resolvePropertyPreview(control.buttonBackFillStyle));
  appendAttribute(html,"data-button-first-gradient-offset",resolvePropertyPreview(control.buttonFirstGradientOffset));
  appendAttribute(html,"data-button-second-gradient-offset",resolvePropertyPreview(control.buttonSecondGradientOffset));
  appendAttribute(html,"data-use-button-first-gradient",resolvePropertyPreview(control.useButtonFirstGradient));
  appendAttribute(html,"data-use-button-second-gradient",resolvePropertyPreview(control.useButtonSecondGradient));
  const button=["padding: 2px 4px;"];
  appendColorStyle(button,"background-color",control.buttonBackgroundColor);
  appendColorStyle(button,"border-color",control.buttonBorderColor);
  appendHeaderBorderWidth(button,control.buttonBorderWidth);
  const radius=getStaticValue(control.buttonCornerRadius);
  if(radius!==undefined&&Number.isFinite(radius)&&radius>=0)button.push(`border-radius: ${toCss(radius)}px;`);
  appendColorGradientStyle(button,createColorGradient({backgroundColor:control.buttonBackgroundColor,firstGradientColor:control.buttonFirstGradientColor,firstGradientOffset:control.buttonFirstGradientOffset,middleGradientColor:control.buttonMiddleGradientColor,secondGradientColor:control.buttonSecondGradientColor,secondGradientOffset:control.buttonSecondGradientOffset,useFirstGradient:control.useButtonFirstGradient,useSecondGradient:control.useButtonSecondGradient}));
  html.push(' style="',button.join(""),'">Status/force button appearance preview</div>');
}

function appendRecipeControl(html: string[], recipeControl: HmiRecipeControl, context: HmiHtmlConvertContext): void {
  const showHeader = recipeControl.showHeader === undefined || getStaticValue(recipeControl.showHeader) === true;
  const showFooter = getStaticValue(recipeControl.showFooter) === true;
  const defaultRecipeName = getStaticValue(recipeControl.defaultRecipeName) ?? "";
  const headerStyle = createRecipeHeaderStyle(recipeControl, context);
  const contentStyle = createRecipeContentStyle(recipeControl, context);

  const cellStyle: string[] = [recipeControl.showGridLines && !getStaticValue(recipeControl.showGridLines) ? "border: 0;" : "border: 1px solid currentColor;"];
  appendColorStyle(cellStyle, "border-color", recipeControl.gridLineColor);
  html.push("<div");
  appendCommonAttributes(
    html,
    recipeControl,
    context,
    true,
    "display: flex; flex-direction: column; overflow: hidden;",
  );
  appendAttribute(html, "data-view-kind", recipeControl.viewKind);
  appendAttribute(html, "data-default-recipe", resolvePropertyPreview(recipeControl.defaultRecipeName));
  appendAttribute(html, "data-view-only", resolvePropertyPreview(recipeControl.viewOnly));
  appendAttribute(html, "data-wrap-around", resolvePropertyPreview(recipeControl.wrapAround));
  appendAttribute(html, "data-lines-per-item", resolvePropertyPreview(recipeControl.linesPerItem));
  appendAttribute(html, "data-header-border-width", resolvePropertyPreview(recipeControl.headerBorderWidth));
  appendAttribute(html, "data-header-corner-radius", resolvePropertyPreview(recipeControl.headerCornerRadius));
  appendAttribute(html, "data-header-border-background-color", resolvePropertyPreview(recipeControl.headerBorderBackgroundColor));
  appendAttribute(html, "data-header-back-fill-style", resolvePropertyPreview(recipeControl.headerBackFillStyle));
  appendAttribute(html, "data-header-edge-style", resolvePropertyPreview(recipeControl.headerEdgeStyle));
  appendAttribute(html, "data-header-first-gradient-color", resolvePropertyPreview(recipeControl.headerFirstGradientColor));
  appendAttribute(html, "data-header-middle-gradient-color", resolvePropertyPreview(recipeControl.headerMiddleGradientColor));
  appendAttribute(html, "data-header-second-gradient-color", resolvePropertyPreview(recipeControl.headerSecondGradientColor));
  appendAttribute(html, "data-header-first-gradient-offset", resolvePropertyPreview(recipeControl.headerFirstGradientOffset));
  appendAttribute(html, "data-header-second-gradient-offset", resolvePropertyPreview(recipeControl.headerSecondGradientOffset));
  appendAttribute(html, "data-use-header-first-gradient", resolvePropertyPreview(recipeControl.useHeaderFirstGradient));
  appendAttribute(html, "data-use-header-second-gradient", resolvePropertyPreview(recipeControl.useHeaderSecondGradient));
  appendAttribute(html, "data-header-font-reference-device-size", resolvePropertyPreview(recipeControl.headerFontReferenceDeviceSize));
  appendAttribute(html, "data-content-font-reference-device-size", resolvePropertyPreview(recipeControl.contentFontReferenceDeviceSize));
  appendAttribute(html, "data-status-bar-font-reference-device-size", resolvePropertyPreview(recipeControl.statusBarFontReferenceDeviceSize));
  appendAttribute(html, "data-combo-box-font-reference-device-size", resolvePropertyPreview(recipeControl.comboBoxFontReferenceDeviceSize));
  appendAttribute(html, "data-word-wrap", resolvePropertyPreview(recipeControl.wordWrap));
  appendAttribute(html, "data-button-background-color", resolvePropertyPreview(recipeControl.buttonBackgroundColor));
  appendAttribute(html, "data-button-border-background-color", resolvePropertyPreview(recipeControl.buttonBorderBackgroundColor));
  appendAttribute(html, "data-button-border-color", resolvePropertyPreview(recipeControl.buttonBorderColor));
  appendAttribute(html, "data-button-first-gradient-color", resolvePropertyPreview(recipeControl.buttonFirstGradientColor));
  appendAttribute(html, "data-button-middle-gradient-color", resolvePropertyPreview(recipeControl.buttonMiddleGradientColor));
  appendAttribute(html, "data-button-second-gradient-color", resolvePropertyPreview(recipeControl.buttonSecondGradientColor));
  appendAttribute(html, "data-button-border-width", resolvePropertyPreview(recipeControl.buttonBorderWidth));
  appendAttribute(html, "data-button-corner-radius", resolvePropertyPreview(recipeControl.buttonCornerRadius));
  appendAttribute(html, "data-button-edge-style", resolvePropertyPreview(recipeControl.buttonEdgeStyle));
  appendAttribute(html, "data-button-back-fill-style", resolvePropertyPreview(recipeControl.buttonBackFillStyle));
  appendAttribute(html, "data-button-first-gradient-offset", resolvePropertyPreview(recipeControl.buttonFirstGradientOffset));
  appendAttribute(html, "data-button-second-gradient-offset", resolvePropertyPreview(recipeControl.buttonSecondGradientOffset));
  appendAttribute(html, "data-use-button-first-gradient", resolvePropertyPreview(recipeControl.useButtonFirstGradient));
  appendAttribute(html, "data-use-button-second-gradient", resolvePropertyPreview(recipeControl.useButtonSecondGradient));
  appendAttribute(html, "data-textual-objects-border-background-color", resolvePropertyPreview(recipeControl.textualObjectsBorderBackgroundColor));
  appendAttribute(html, "data-textual-objects-border-color", resolvePropertyPreview(recipeControl.textualObjectsBorderColor));
  appendAttribute(html, "data-textual-objects-border-width", resolvePropertyPreview(recipeControl.textualObjectsBorderWidth));
  appendAttribute(html, "data-textual-objects-corner-radius", resolvePropertyPreview(recipeControl.textualObjectsCornerRadius));
  appendAttribute(html, "data-textual-objects-edge-style", resolvePropertyPreview(recipeControl.textualObjectsEdgeStyle));
  const buttonPreview = createRecipeButtonPreviewStyle(recipeControl);
  if (buttonPreview.length > 0) appendAttribute(html, "data-button-preview-style", buttonPreview);
  appendAttribute(html, "data-enable-recipe-dialog", resolvePropertyPreview(recipeControl.enableRecipeDialog));
  appendAttribute(html, "data-show-grid-lines", resolvePropertyPreview(recipeControl.showGridLines));
  appendAttribute(html, "data-grid-line-color", resolvePropertyPreview(recipeControl.gridLineColor));
  appendAttribute(html, "data-show-status-bar", resolvePropertyPreview(recipeControl.showStatusBar));
  appendAttribute(html, "data-show-numbers", resolvePropertyPreview(recipeControl.showNumbers));
  appendAttribute(html, "data-selection-background-color", resolvePropertyPreview(recipeControl.selectionBackgroundColor));
  appendAttribute(html, "data-selection-foreground-color", resolvePropertyPreview(recipeControl.selectionForegroundColor));
  appendAttribute(html, "data-alternating-row-background-color", resolvePropertyPreview(recipeControl.alternatingRowBackgroundColor));
  html.push(">");
  if (recipeControl.runtimeData) {
    html.push("<hmi-recipe-editor");
    appendAttribute(html, "runtime-data", JSON.stringify({
      ...recipeControl.runtimeData, showSaveButton: getStaticValue(recipeControl.showSaveButton),
    }));
    html.push("></hmi-recipe-editor></div>");
    return;
  }
  appendRecipeColumnMetadata(html, recipeControl, context);

  if (recipeControl.viewKind === HmiRecipeViewKind.Selector) {
    if (showHeader)
      html.push("<div style=\"flex: 0 0 auto; border-bottom: 1px solid currentColor; padding: 2px 4px;", headerStyle, "\">Recipe selector</div>");
    html.push(
      "<div style=\"flex: 1 1 auto; display: grid; place-items: center; overflow: hidden;", contentStyle, "\">",
      createRecipeSelectorTextPreview(recipeControl, defaultRecipeName),
      "</div>",
    );
  } else {
    const visibleColumns = recipeControl.columnDefinitions.filter(
      (column) => column.visible === undefined || getStaticValue(column.visible) === true,
    );
    html.push(recipeControl.alternatingRowBackgroundColor === undefined ? "<table" : '<table class="hmi-recipe-table"');
    html.push(" style=\"width: 100%; border-collapse: collapse; table-layout: fixed;", contentStyle, "\"><colgroup>");
    for (const column of visibleColumns) {
      html.push("<col");
      const width = getStaticValue(column.width);
      if (width !== undefined && Number.isFinite(width) && width >= 0)
        appendAttribute(html, "style", `width: ${toCss(width)}px;`);
      html.push(">");
    }
    html.push("</colgroup>");
    if (showHeader) {
      html.push("<thead><tr>");
      for (const column of visibleColumns) {
        html.push("<th style=\"", cellStyle.join(""), "overflow: hidden; text-overflow: ellipsis;", headerStyle, "\"");
        appendAttribute(html, "data-column-type", column.type);
        html.push(">", escapeHtml(column.headerText?.getText(context.options.cultureLcid) ?? column.type), "</th>");
      }
      html.push("</tr></thead>");
    }
    html.push("<tbody><tr><td");
    appendAttribute(html, "colspan", Math.max(visibleColumns.length, 1).toString());
    html.push(" style=\"", recipeControl.showGridLines || recipeControl.gridLineColor ? cellStyle.join("") : "", "text-align: center;\">Recipe data not loaded</td></tr></tbody></table>");
  }

  appendRecipeSelectionPreview(html, recipeControl, context);

  if (recipeControl.showStatusBar && getStaticValue(recipeControl.showStatusBar)) {
    const statusStyle = ["flex: 0 0 auto; padding: 2px 4px;"];
    if (recipeControl.statusBarFont !== undefined) appendFont(statusStyle, recipeControl.statusBarFont.getForCulture(context.options.cultureLcid));
    html.push('<div class="hmi-recipe-status-bar" style="', statusStyle.join(""), '">Recipe status not loaded</div>');
  }

  if (showFooter)
    html.push("<div style=\"flex: 0 0 auto; border-top: 1px solid currentColor; padding: 2px 4px;\">Recipe control</div>");
  html.push("</div>");
}

function appendRecipeColumnMetadata(html: string[], control: HmiRecipeControl, context: HmiHtmlConvertContext): void {
  for (let index = 0; index < control.columnDefinitions.length; index++) {
    const column = control.columnDefinitions[index]!;
    html.push("<div hidden data-recipe-column-definition");
    appendAttribute(html, "data-column-index", index.toString());
    appendAttribute(html, "data-column-type", column.type);
    appendAttribute(html, "data-source-type", column.sourceType, true);
    appendAttribute(html, "data-column-visible", resolvePropertyPreview(column.visible));
    let widthPreview = resolvePropertyPreview(column.width);
    const width = getStaticValue(column.width);
    if ((column.width?.kind !== HmiPropertyKind.Expression || !(column.width as HmiExpressionProperty<number>).expression?.trim()) &&
        width !== undefined && !Number.isFinite(width))
      widthPreview = width.toString();
    appendAttribute(html, "data-column-width", widthPreview);
    appendAttribute(html, "data-header-text", column.headerText?.getText(context.options.cultureLcid), true);
    html.push("></div>");
  }
}

function appendRecipeSelectionPreview(html: string[], control: HmiRecipeControl, context: HmiHtmlConvertContext): void {
  if (control.selectionBackgroundColor === undefined && control.selectionForegroundColor === undefined) return;
  const style = ["flex: 0 0 auto; padding: 2px 4px;"];
  appendColorStyle(style, "background-color", control.selectionBackgroundColor);
  appendColorStyle(style, "color", control.selectionForegroundColor);
  if (control.contentFont !== undefined) appendFont(style, control.contentFont.getForCulture(context.options.cultureLcid));
  html.push('<div class="hmi-recipe-selection-preview" data-preview="appearance" style="', style.join(""), '">Selection appearance preview</div>');
}

function createRecipeButtonPreviewStyle(control: HmiRecipeControl): string {
  const style: string[] = [];
  appendColorStyle(style, "background-color", control.buttonBackgroundColor);
  appendColorStyle(style, "border-color", control.buttonBorderColor);
  appendHeaderBorderWidth(style, control.buttonBorderWidth);
  const radius = getStaticValue(control.buttonCornerRadius);
  if (radius !== undefined && radius >= 0) style.push(`border-radius: ${toCss(radius)}px;`);
  appendColorGradientStyle(style, createColorGradient({
    backgroundColor: control.buttonBackgroundColor, firstGradientColor: control.buttonFirstGradientColor, firstGradientOffset: control.buttonFirstGradientOffset,
    middleGradientColor: control.buttonMiddleGradientColor, secondGradientColor: control.buttonSecondGradientColor, secondGradientOffset: control.buttonSecondGradientOffset,
    useFirstGradient: control.useButtonFirstGradient, useSecondGradient: control.useButtonSecondGradient,
  }));
  return style.join("");
}

function createRecipeSelectorTextPreview(control: HmiRecipeControl, text: string): string {
  const style: string[] = [];
  appendColorStyle(style, "border-color", control.textualObjectsBorderColor);
  appendHeaderBorderWidth(style, control.textualObjectsBorderWidth);
  const radius = getStaticValue(control.textualObjectsCornerRadius);
  if (radius !== undefined && radius >= 0) style.push(`border-radius: ${toCss(radius)}px;`);
  if (style.length === 0) return escapeHtml(text);
  return `<span data-recipe-selector-text="true" style="${style.join("")}">${escapeHtml(text)}</span>`;
}

function createRecipeHeaderStyle(recipeControl: HmiRecipeControl, context: HmiHtmlConvertContext): string {
  const style: string[] = [];
  appendColorStyle(style, "background-color", recipeControl.headerBackgroundColor);
  appendColorGradientStyle(style, createColorGradient({
    backgroundColor: recipeControl.headerBackgroundColor, firstGradientColor: recipeControl.headerFirstGradientColor, firstGradientOffset: recipeControl.headerFirstGradientOffset,
    middleGradientColor: recipeControl.headerMiddleGradientColor, secondGradientColor: recipeControl.headerSecondGradientColor, secondGradientOffset: recipeControl.headerSecondGradientOffset,
    useFirstGradient: recipeControl.useHeaderFirstGradient, useSecondGradient: recipeControl.useHeaderSecondGradient,
  }));
  appendColorStyle(style, "color", recipeControl.headerForegroundColor);
  appendColorStyle(style, "border-color", recipeControl.headerBorderColor);
  appendHeaderBorderWidth(style, recipeControl.headerBorderWidth);
  const radius = getStaticValue(recipeControl.headerCornerRadius);
  if (radius !== undefined && Number.isFinite(radius) && radius >= 0) style.push(`border-radius: ${toCss(radius)}px;`);
  if (recipeControl.headerFont !== undefined) appendFont(style, recipeControl.headerFont.getForCulture(context.options.cultureLcid));
  return style.join("");
}

function createRecipeContentStyle(recipeControl: HmiRecipeControl, context: HmiHtmlConvertContext): string {
  const style: string[] = [];
  appendColorStyle(style, "--hmi-recipe-even-row-background", recipeControl.alternatingRowBackgroundColor);
  appendColorStyle(style, "background-color", recipeControl.contentBackgroundColor);
  appendColorStyle(style, "color", recipeControl.contentForegroundColor);
  const contentFont = recipeControl.viewKind === HmiRecipeViewKind.Selector
    ? recipeControl.comboBoxFont ?? recipeControl.contentFont : recipeControl.contentFont;
  if (contentFont !== undefined) appendFont(style, contentFont.getForCulture(context.options.cultureLcid));
  const wordWrap = getStaticValue(recipeControl.wordWrap);
  if (wordWrap !== undefined)
    style.push(wordWrap ? "white-space: normal;overflow-wrap: anywhere;" : "white-space: nowrap;");
  return style.join("");
}

function appendAuditTrailControl(html: string[], auditTrailControl: HmiAuditTrailControl, context: HmiHtmlConvertContext): void {
  const showHeader = auditTrailControl.showHeader === undefined || getStaticValue(auditTrailControl.showHeader) === true;
  const visibleFields = auditTrailControl.fields.filter(
    (field) => field.visible === undefined || getStaticValue(field.visible) === true,
  );

  html.push("<div");
  appendCommonAttributes(
    html,
    auditTrailControl,
    context,
    true,
    "display: flex; flex-direction: column; overflow: hidden;",
  );
  appendAttribute(html, "data-view-kind", auditTrailControl.viewKind);
  appendAttribute(html, "data-lines-per-entry", resolvePropertyPreview(auditTrailControl.linesPerEntry));
  appendAttribute(html, "data-word-wrap", resolvePropertyPreview(auditTrailControl.wordWrap));
  appendAttribute(html, "data-wrap-around", resolvePropertyPreview(auditTrailControl.wrapAround));
  appendAttribute(html, "data-receive-selection-from", auditTrailControl.receiveSelectionFrom);
  html.push(">");

  if (auditTrailControl.viewKind === HmiAuditTrailViewKind.Detail) {
    if (showHeader)
      html.push("<div style=\"flex: 0 0 auto; border-bottom: 1px solid currentColor; padding: 2px 4px;\">Audit trail detail</div>");
    html.push("<dl style=\"margin: 0; padding: 2px 4px; overflow: hidden;\">");
    for (const field of visibleFields) {
      html.push("<dt");
      appendAttribute(html, "data-field", field.field);
      html.push(">", escapeHtml(field.headerText?.getDisplayText(context.options.cultureLcid) ?? field.field), "</dt><dd>—</dd>");
    }
    html.push("</dl>");
  } else {
    html.push("<table style=\"width: 100%; border-collapse: collapse; table-layout: fixed;\">");
    if (showHeader) {
      html.push("<thead><tr>");
      for (const field of visibleFields) {
        html.push("<th style=\"border: 1px solid currentColor; overflow: hidden; text-overflow: ellipsis;\"");
        appendAttribute(html, "data-field", field.field);
        appendAttribute(html, "data-time-format", field.timeAndDateFormat);
        html.push(">", escapeHtml(field.headerText?.getDisplayText(context.options.cultureLcid) ?? field.field), "</th>");
      }
      html.push("</tr></thead>");
    }
    html.push("<tbody><tr><td");
    appendAttribute(html, "colspan", Math.max(visibleFields.length, 1).toString());
    html.push(" style=\"text-align: center;\">Audit data not loaded</td></tr></tbody></table>");
  }

  html.push("</div>");
}

function appendAlarmControl(html: string[], alarmControl: HmiAlarmControl, context: HmiHtmlConvertContext): void {
  const showHeader = alarmControl.showHeader === undefined || getStaticValue(alarmControl.showHeader) === true;
  const showTitle = getStaticValue(alarmControl.showTitle) === true;
  const listMode = getStaticValue(alarmControl.listMode) ?? HmiAlarmListMode.All;
  const alarmSource = getStaticValue(alarmControl.alarmSourceType);
  const sourceSet = alarmSource === HmiAlarmSourceType.AlarmStatistics && alarmControl.columnSets.some(set => set.name === 'AlarmStatisticsView') ? 'AlarmStatisticsView' : undefined;
  const setName = alarmControl.activeColumnSet ?? sourceSet ?? alarmControl.defaultColumnSet;
  const selectedSet = setName === undefined ? undefined : alarmControl.columnSets.find(set => set.name === setName);
  const columns = selectedSet?.columns ?? alarmControl.columnDefinitions;
  const visibleColumns = columns.filter(
    (column) => column.visible === undefined || getStaticValue(column.visible) === true,
  ).sort((left, right) => (getStaticValue(left.order) ?? 2147483647) - (getStaticValue(right.order) ?? 2147483647));
  const allowColumnResize = resolveStaticValue(selectedSet?.allowColumnResize ?? alarmControl.allowColumnResize, context, tryConvertFaceplateBooleanValue) === true &&
    resolveStaticValue(alarmControl.enabled, context, tryConvertFaceplateBooleanValue) === true;
  const showSortIcon = resolveStaticValue(alarmControl.showSortIcon, context, tryConvertFaceplateBooleanValue) === true;
  const autoScroll = resolveStaticValue(alarmControl.autoScroll, context, tryConvertFaceplateBooleanValue) === true;
  const canToggleAutoScroll = getStaticValue(alarmControl.showToolbar) === true &&
    resolveStaticValue(alarmControl.enabled, context, tryConvertFaceplateBooleanValue) === true &&
    alarmControl.toolbarButtons.some(button => button.type === HmiAlarmToolbarButtonType.ToggleAutoScroll &&
      getStaticValue(button.visible) !== false && isAlarmToolbarButtonAvailable(button, context));
  const showSortIndex = (!autoScroll || canToggleAutoScroll) && resolveStaticValue(alarmControl.showSortIndex, context, tryConvertFaceplateBooleanValue) === true;
  const showRowLabels = resolveStaticValue(alarmControl.showRowLabels, context, tryConvertFaceplateBooleanValue) === true &&
    (visibleColumns.length > 0 || columns.length === 0);

  html.push("<hmi-alarm-control");
  const snapshot = context.options.alarmSnapshot?.(alarmControl);
  if (snapshot) appendAttribute(html, "data-hmi-alarms", JSON.stringify(snapshot));
  appendCommonAttributes(
    html,
    alarmControl,
    context,
    true,
    createAlarmControlStyle(alarmControl, context, selectedSet),
  );
  appendAttribute(html, "data-window-resizable", resolvePropertyPreview(alarmControl.resizable));
  appendAttribute(html, "data-window-movable", resolvePropertyPreview(alarmControl.movable));
  appendAttribute(html, "data-window-closeable", resolvePropertyPreview(alarmControl.closeable));
  appendAttribute(html, "data-header-background-color", resolvePropertyPreview(alarmControl.headerBackgroundColor));
  appendAttribute(html, "data-header-foreground-color", resolvePropertyPreview(alarmControl.headerForegroundColor));
  appendAttribute(html, "data-header-border-color", resolvePropertyPreview(alarmControl.headerBorderColor));
  appendAttribute(html, "data-show-toolbar", resolvePropertyPreview(alarmControl.showToolbar));
  appendAttribute(html, "data-show-toolbar-tooltips", resolvePropertyPreview(alarmControl.showToolbarTooltips));
  const position = getStaticValue(alarmControl.toolbarPosition)
    ?? (getStaticValue(alarmControl.toolbarAlignment) === HmiVerticalAlignment.Top ? HmiToolbarPosition.Top : HmiToolbarPosition.Bottom);
  appendAttribute(html, "data-toolbar-alignment", alarmControl.toolbarPosition
    ? resolvePropertyPreview(alarmControl.toolbarPosition) : resolvePropertyPreview(alarmControl.toolbarAlignment));
  appendAttribute(html, "data-toolbar-background-color", resolvePropertyPreview(alarmControl.toolbarBackgroundColor));
  appendAttribute(html, "data-use-toolbar-background-color", resolvePropertyPreview(alarmControl.useToolbarBackgroundColor));
  appendAttribute(html, "data-toolbar-foreground-color", resolvePropertyPreview(alarmControl.toolbarForegroundColor));
  appendAttribute(html, "data-view-kind", alarmControl.viewKind);
  appendAttribute(html, "data-active-column-set", alarmControl.activeColumnSet);
  appendAttribute(html, "data-default-column-set", alarmControl.defaultColumnSet);
  appendAttribute(html, "data-alarm-source-type", alarmSource === undefined ? undefined : HmiAlarmSourceType[alarmSource] ?? String(alarmSource));
  appendAttribute(html, "data-list-mode", listMode);
  appendAttribute(html, "data-show-sort-icon", resolvePropertyPreview(alarmControl.showSortIcon));
  appendAttribute(html, "data-show-sort-index", resolvePropertyPreview(alarmControl.showSortIndex));
  if (alarmControl.autoScroll !== undefined)
    appendAttribute(html, "data-auto-scroll", autoScroll === true ? "true" : "false");
  appendAttribute(html, "data-auto-complete-rows", resolvePropertyPreview(alarmControl.autoCompleteRows));
  appendAttribute(html, "data-auto-complete-columns", resolvePropertyPreview(alarmControl.autoCompleteColumns));
  appendAttribute(html, "data-show-row-labels", resolvePropertyPreview(alarmControl.showRowLabels));
  appendAttribute(html, "data-row-label-alignment", resolvePropertyPreview(alarmControl.rowLabelAlignment));
  appendAttribute(html, "data-time-base", resolvePropertyPreview(alarmControl.timeBase));
  appendAttribute(html, "data-shorten-cell-contents", resolvePropertyPreview(alarmControl.shortenCellContents));
  appendAttribute(html, "data-shorten-column-titles", resolvePropertyPreview(alarmControl.shortenColumnTitles));
  appendAttribute(html, "data-cell-padding-top", resolvePropertyPreview(alarmControl.cellPaddingTop));
  appendAttribute(html, "data-cell-padding-right", resolvePropertyPreview(alarmControl.cellPaddingRight));
  appendAttribute(html, "data-cell-padding-bottom", resolvePropertyPreview(alarmControl.cellPaddingBottom));
  appendAttribute(html, "data-cell-padding-left", resolvePropertyPreview(alarmControl.cellPaddingLeft));
  appendAttribute(html, "data-number-of-rows", resolvePropertyPreview(alarmControl.numberOfRows));
  appendAttribute(html, "data-lines-per-alarm", resolvePropertyPreview(alarmControl.linesPerAlarm));
  appendAttribute(html, "data-use-project-settings", resolvePropertyPreview(alarmControl.useProjectSettings));
  appendAttribute(html, "data-word-wrap", resolvePropertyPreview(alarmControl.wordWrap));
  appendAttribute(html, "data-wrap-around", resolvePropertyPreview(alarmControl.wrapAround));
  appendAttribute(html, "data-show-waiting-message", resolvePropertyPreview(alarmControl.showWaitingMessage));
  appendAttribute(html, "data-show-out-of-scope-alarms", resolvePropertyPreview(alarmControl.showOutOfScopeAlarms));
  appendAttribute(html, "data-filtered-triggers", alarmControl.filteredTriggers.length === 0 ? undefined : alarmControl.filteredTriggers.join(","));
  appendAttribute(html, "data-alarm-identifier", resolvePropertyPreview(alarmControl.alarmIdentifier));
  appendAttribute(html, "data-grid-line-color", resolvePropertyPreview(alarmControl.gridLineColor));
  appendAttribute(html, "data-grid-line-width", resolvePropertyPreview(alarmControl.gridLineWidth));
  appendAttribute(html, "data-show-horizontal-grid-lines", resolvePropertyPreview(alarmControl.showHorizontalGridLines));
  appendAttribute(html, "data-show-vertical-grid-lines", resolvePropertyPreview(alarmControl.showVerticalGridLines));
  appendAttribute(html, "data-show-horizontal-scrollbar", resolvePropertyPreview(alarmControl.showHorizontalScrollbar));
  appendAttribute(html, "data-show-vertical-scrollbar", resolvePropertyPreview(alarmControl.showVerticalScrollbar));
  appendAttribute(html, "data-horizontal-scrollbar-visibility", resolvePropertyPreview(alarmControl.horizontalScrollBarVisibility));
  appendAttribute(html, "data-vertical-scrollbar-visibility", resolvePropertyPreview(alarmControl.verticalScrollBarVisibility));
  appendAttribute(html, "data-table-background-color", resolvePropertyPreview(alarmControl.tableBackgroundColor));
  appendAttribute(html, "data-table-foreground-color", resolvePropertyPreview(alarmControl.tableForegroundColor));
  appendAttribute(html, "data-use-alternating-row-colors", resolvePropertyPreview(alarmControl.useAlternatingRowColors));
  appendAttribute(html, "data-alternating-row-background-color", resolvePropertyPreview(alarmControl.alternatingRowBackgroundColor));
  appendAttribute(html, "data-alternating-row-foreground-color", resolvePropertyPreview(alarmControl.alternatingRowForegroundColor));
  appendAttribute(html, "data-table-header-background-color", resolvePropertyPreview(alarmControl.tableHeaderBackgroundColor));
  appendAttribute(html, "data-table-header-foreground-color", resolvePropertyPreview(alarmControl.tableHeaderForegroundColor));
  appendAttribute(html, "data-table-header-horizontal-alignment", resolvePropertyPreview(alarmControl.tableHeaderHorizontalAlignment));
  appendAttribute(html, "data-table-header-border-color", resolvePropertyPreview(alarmControl.tableHeaderBorderColor));
  appendAttribute(html, "data-selection-background-color", resolvePropertyPreview(alarmControl.selectionBackgroundColor));
  appendAttribute(html, "data-selection-foreground-color", resolvePropertyPreview(alarmControl.selectionForegroundColor));
  appendAttribute(html, "data-selection-rectangle-mode", resolvePropertyPreview(alarmControl.selectionRectangleMode));
  appendAttribute(html, "data-use-automatic-selection-rectangle-color", resolvePropertyPreview(alarmControl.useAutomaticSelectionRectangleColor));
  appendAttribute(html, "data-selection-rectangle-color", resolvePropertyPreview(alarmControl.selectionRectangleColor));
  appendAttribute(html, "data-selection-rectangle-width", resolvePropertyPreview(alarmControl.selectionRectangleWidth));
  appendAttribute(html, "data-show-status-bar", resolvePropertyPreview(alarmControl.showStatusBar));
  appendAttribute(html, "data-status-bar-background-color", resolvePropertyPreview(alarmControl.statusBarBackgroundColor));
  appendAttribute(html, "data-use-status-bar-background-color", resolvePropertyPreview(alarmControl.useStatusBarBackgroundColor));
  appendAttribute(html, "data-status-bar-text", alarmControl.statusBarText?.getText(context.options.cultureLcid), true);
  appendAttribute(html, "data-show-status-bar-tooltips", resolvePropertyPreview(alarmControl.showStatusBarTooltips));
  appendAttribute(html, "data-status-bar-foreground-color", resolvePropertyPreview(alarmControl.statusBarForegroundColor));
  if (alarmControl.messageBlocks.length > 0) appendAttribute(html, "data-message-block-count", String(alarmControl.messageBlocks.length));
  html.push(">");
  if (alarmControl.messageBlocks.length) {
    html.push("<template data-hmi-alarm-message-blocks>");
    appendAlarmMessageBlocks(html, alarmControl, context);
    html.push("</template>");
  }
  if (alarmControl.columnSets.length > 0)
    for (const set of alarmControl.columnSets)
      appendGridColumnTextTrimmingMetadata(html, set.columns.map(column => [column.sourceType, column.headerTextTrimming, column.contentTextTrimming]), set.name);
  else appendGridColumnTextTrimmingMetadata(html, alarmControl.columnDefinitions.map(column => [column.sourceType, column.headerTextTrimming, column.contentTextTrimming]));
  const configuredViews = alarmControl.columnSets.filter(set => set.allowSort !== undefined || set.allowFilter !== undefined || set.allowColumnReorder !== undefined || set.allowColumnResize !== undefined ||
    set.backgroundColor !== undefined || set.foregroundColor !== undefined || set.headerBackgroundColor !== undefined ||
    set.headerForegroundColor !== undefined || set.headerBorderColor !== undefined || set.contentFont !== undefined || set.headerFont !== undefined ||
    set.gridLineColor !== undefined || set.gridLineWidth !== undefined || set.gridLineVisibility !== undefined || set.rowHeight !== undefined ||
    set.cellPaddingLeft !== undefined || set.cellPaddingTop !== undefined || set.cellPaddingRight !== undefined || set.cellPaddingBottom !== undefined ||
    set.horizontalScrollBarVisibility !== undefined || set.verticalScrollBarVisibility !== undefined || set.gridSelectionMode !== undefined || set.selectFullRow !== undefined ||
    set.alternateBackgroundColor !== undefined || set.alternateForegroundColor !== undefined || set.selectionBackgroundColor !== undefined || set.selectionForegroundColor !== undefined || set.selectionBorderColor !== undefined || set.headerSelectionBackgroundColor !== undefined || set.headerSelectionForegroundColor !== undefined || set.selectionBorderWidth !== undefined || set.coloringMode !== undefined || set.columnHeaderType !== undefined || set.rowHeaderType !== undefined);
  if (configuredViews.length > 0) {
    html.push('<template class="hmi-alarm-view-settings">');
    for (const set of configuredViews) {
      html.push("<div");
      appendAlarmViewSettings(html, set, context);
      html.push("></div>");
    }
    html.push("</template>");
  }

  if (showTitle) {
    const title = resolveAlarmTitle(alarmControl, listMode, context);
    html.push("<div style=\"", createAlarmHeaderStyle(alarmControl, context));
    if (getStaticValue(alarmControl.movable) === true)
      html.push("cursor: move;");
    html.push("\"><span style=\"flex: 1 1 auto; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;\">", escapeHtml(title), "</span>");
    if (getStaticValue(alarmControl.closeable) === true)
      html.push("<button type=\"button\" aria-label=\"Close\" disabled style=\"flex: 0 0 auto;\">×</button>");
    html.push("</div>");
  }

  const side = position === HmiToolbarPosition.Left || position === HmiToolbarPosition.Right;
  const before = position === HmiToolbarPosition.Top || position === HmiToolbarPosition.Left;
  if (side) html.push('<div class="hmi-alarm-body" style="display:flex;flex:1 0 auto;min-width:0;">');
  if (before) appendAlarmToolbar(html, alarmControl, context, position, canToggleAutoScroll, autoScroll);
  if (side) html.push('<div class="hmi-alarm-content" style="flex:1 1 0;min-width:0;">');

  html.push("<table class=\"hmi-alarm-table");
  const coloringMode = getStaticValue(selectedSet?.coloringMode);
  if (coloringMode === 2 || ((coloringMode !== 0 && coloringMode !== 1 && coloringMode !== 2) && getStaticValue(alarmControl.useAlternatingRowColors) === true))
    html.push(" hmi-alarm-table--alternating");
  else if (coloringMode === 1)
    html.push(" hmi-alarm-table--alternating-columns");
  html.push('"');
  appendAlarmViewSettings(html, selectedSet, context);
  html.push(" style=\"", createAlarmTableStyle(alarmControl, selectedSet, context), "\">");
  if (visibleColumns.length > 0 || showRowLabels) {
    html.push("<colgroup>");
    if (showRowLabels) {
      html.push('<col data-alarm-row-label="" style="width: 3em;">');
      if (visibleColumns.length === 0) html.push("<col>");
    }
    for (const column of visibleColumns) {
      html.push("<col");
      appendAttribute(html, "data-column-type", column.type);
      appendAttribute(html, "data-column-source-type", column.sourceType);
      appendAttribute(html, "data-allow-sort", resolvePropertyPreview(column.allowSort));
      appendAttribute(html, "data-sort-order", resolvePropertyPreview(column.sortOrder));
      appendAttribute(html, "data-sort-direction", resolvePropertyPreview(column.sortDirection));
      appendAttribute(html, "data-minimum-width", resolvePropertyPreview(column.minimumWidth));
      appendAttribute(html, "data-maximum-width", resolvePropertyPreview(column.maximumWidth));
      appendAttribute(html, "data-output-format", resolvePropertyPreview(column.outputFormat), true);
      appendAttribute(html, "data-header-horizontal-alignment", resolvePropertyPreview(column.headerHorizontalAlignment));
      appendAttribute(html, "data-header-vertical-alignment", resolvePropertyPreview(column.headerVerticalAlignment));

      appendAttribute(html, "data-header-text-trimming", resolvePropertyPreview(column.headerTextTrimming));
      appendAttribute(html, "data-content-text-trimming", resolvePropertyPreview(column.contentTextTrimming));
      appendAttribute(html, "data-content-horizontal-alignment", resolvePropertyPreview(column.contentHorizontalAlignment));
      appendAttribute(html, "data-content-vertical-alignment", resolvePropertyPreview(column.contentVerticalAlignment));
      appendAttribute(html, "data-width", resolvePropertyPreview(column.width));
      appendAttribute(html, "data-auto-size", resolvePropertyPreview(column.autoSize));
      const width = getStaticValue(column.width);
      if (getStaticValue(column.autoSize) !== true && width !== undefined && Number.isFinite(width) && width >= 0)
        appendAttribute(html, "style", `width: ${toCss(width)}px;`);
      html.push(">");
    }
    html.push("</colgroup>");
  }
  const gridCellStyle = createAlarmGridCellStyle(alarmControl, selectedSet);
  const headerShadingStyle = createAlarmHeaderShadingStyle(alarmControl, context);
  const columnHeaderType = getStaticValue(selectedSet?.columnHeaderType);
  if (showHeader && columnHeaderType !== 0 && (visibleColumns.length > 0 || columns.length === 0)) {
    const headerCellStyle = createAlarmTableHeaderCellStyle(alarmControl, gridCellStyle, context, selectedSet) + headerShadingStyle;
    html.push("<thead><tr>");
    if (showRowLabels) html.push('<th aria-hidden="true" style="', headerCellStyle, '"></th>');
    if (visibleColumns.length === 0)
      html.push("<th style=\"", headerCellStyle, "\">", escapeHtml(resolveAlarmViewLabel(alarmControl.viewKind)), "</th>");
    let headingIndex = 0;
    for (const column of visibleColumns) {
      headingIndex++;
      html.push("<th style=\"", headerCellStyle, alarmControl.shortenColumnTitles === undefined
        ? "overflow: hidden; text-overflow: ellipsis;" : "");
      if (allowColumnResize) html.push("position: relative;");
      const width = getStaticValue(column.width);
      if (getStaticValue(column.autoSize) !== true && width !== undefined && Number.isFinite(width) && width >= 0)
        html.push(`width: ${toCss(width)}px;`);
      const alignment = getStaticValue(column.headerHorizontalAlignment ?? column.alignment);
      if (alignment !== undefined) html.push(`text-align: ${horizontalAlignmentToCss(alignment)};`);
      const vertical = getStaticValue(column.headerVerticalAlignment);
      if (vertical !== undefined && vertical !== HmiVerticalAlignment.Stretch)
        html.push(`vertical-align: ${vertical === HmiVerticalAlignment.Top ? "top" : vertical === HmiVerticalAlignment.Bottom ? "bottom" : "middle"};`);
      html.push(createGridHeaderTextTrimmingStyle(column.headerTextTrimming), '"');
      appendAttribute(html, "data-column-type", column.type);
      appendAttribute(html, "data-column-source-type", column.sourceType);
      appendAttribute(html, "data-allow-sort", resolvePropertyPreview(column.allowSort));
      appendAttribute(html, "data-sort-order", resolvePropertyPreview(column.sortOrder));
      appendAttribute(html, "data-sort-direction", resolvePropertyPreview(column.sortDirection));
      appendAttribute(html, "data-minimum-width", resolvePropertyPreview(column.minimumWidth));
      appendAttribute(html, "data-maximum-width", resolvePropertyPreview(column.maximumWidth));
      appendAttribute(html, "data-output-format", resolvePropertyPreview(column.outputFormat), true);
      appendAttribute(html, "data-header-horizontal-alignment", resolvePropertyPreview(column.headerHorizontalAlignment));
      appendAttribute(html, "data-header-vertical-alignment", resolvePropertyPreview(column.headerVerticalAlignment));

      appendAttribute(html, "data-header-text-trimming", resolvePropertyPreview(column.headerTextTrimming));
      appendAttribute(html, "data-content-text-trimming", resolvePropertyPreview(column.contentTextTrimming));
      appendAttribute(html, "data-content-horizontal-alignment", resolvePropertyPreview(column.contentHorizontalAlignment));
      appendAttribute(html, "data-content-vertical-alignment", resolvePropertyPreview(column.contentVerticalAlignment));
      appendAttribute(html, "data-sort-mode", resolvePropertyPreview(column.sortMode));
      appendAttribute(html, "data-sort-index", resolvePropertyPreview(column.sortIndex));
      appendAttribute(html, "data-decimal-places", resolvePropertyPreview(column.decimalPlaces));
      appendAttribute(html, "data-leading-zeros", resolvePropertyPreview(column.leadingZeros));
      appendAttribute(html, "data-automatic-decimal-places", resolvePropertyPreview(column.automaticDecimalPlaces));
      appendAttribute(html, "data-exponential-format", resolvePropertyPreview(column.exponentialFormat));
      appendAttribute(html, "data-time-format", column.timeAndDateFormat);
      appendAttribute(html, "data-date-format", column.dateFormat, true);
      appendAttribute(html, "data-time-format-pattern", column.timeFormat, true);
      appendAttribute(html, "data-show-date", resolvePropertyPreview(column.showDate));
      appendAttribute(html, "data-symbol", column.symbol);
      html.push(">");
      const heading = columnHeaderType === 1 ? headingIndex.toString()
        : column.headerText?.getDisplayText(context.options.cultureLcid) ?? column.sourceType ?? column.type;
      if (showSortIcon || showSortIndex)
        appendAlarmSortingHeading(html, column, context, heading, showSortIcon, showSortIndex, allowColumnResize, canToggleAutoScroll, autoScroll);
      else
        appendGridHeaderText(html, heading, column.headerTextTrimming);
      if (allowColumnResize) {
        html.push('<span data-alarm-column-resize="" role="separator" aria-orientation="vertical" tabindex="0"');
        appendAttribute(html, "aria-label", `Resize column ${heading}`);
        html.push(' style="position: absolute; inset-block: 0; inset-inline-end: 0; width: 7px; cursor: col-resize; touch-action: none;"></span>');
      }
      html.push("</th>");
    }
    html.push("</tr></thead>");
  }
  html.push("<tbody><tr><td");
  appendAttribute(html, "colspan", (Math.max(visibleColumns.length, 1) + (showRowLabels ? 1 : 0)).toString());
  html.push(" style=\"text-align: center;", gridCellStyle, createAlarmShorteningStyle(alarmControl.shortenCellContents));
  appendColorStyle(html, "background-color", alarmControl.selectionBackgroundColor);
  appendColorStyle(html, "color", alarmControl.selectionForegroundColor);
  appendAlarmSelectionRectangleStyle(html, alarmControl);
  appendColorStyle(html, "background-color", selectedSet?.backgroundColor);
  appendColorStyle(html, "color", selectedSet?.foregroundColor);
  const rowHeight = getStaticValue(selectedSet?.rowHeight);
  if (rowHeight !== undefined && Number.isFinite(rowHeight) && rowHeight >= 0)
    html.push(rowHeight === 0 ? "height: auto;" : `height: ${toCss(rowHeight)}px;`);
  html.push("\">Alarm data not loaded</td></tr></tbody></table>");
  html.push('<template data-hmi-alarm-row><tr>');
  if (showRowLabels) {
    const alignment = getStaticValue(alarmControl.rowLabelAlignment) ?? HmiHorizontalAlignment.Left;
    html.push('<th scope="row" data-alarm-row-label="" style="', gridCellStyle, headerShadingStyle,
      'white-space: nowrap; overflow: hidden; text-align: ', horizontalAlignmentToCss(alignment), ';"></th>');
  }
  const rowColumns = visibleColumns.length ? visibleColumns : columns.length ? [] : [Object.assign(new HmiAlarmColumn(), {type: HmiAlarmColumnType.Message})];
  for (const column of rowColumns) {
    html.push('<td'); appendAttribute(html, "data-column-type", column.type); appendAttribute(html, "data-column-source-type", column.sourceType);
    html.push(' style="', gridCellStyle, createAlarmShorteningStyle(alarmControl.shortenCellContents), 'white-space:', getStaticValue(alarmControl.wordWrap) ? 'normal;' : 'nowrap;');
    const alignment=getStaticValue(column.contentHorizontalAlignment ?? column.alignment);if(alignment!==undefined)html.push(`text-align:${horizontalAlignmentToCss(alignment)};`);
    html.push('"></td>');
  }
  html.push('</tr></template>');


  if (side) html.push("</div>");
  if (!before) appendAlarmToolbar(html, alarmControl, context, position, canToggleAutoScroll, autoScroll);
  if (side) html.push("</div>");
  if (getStaticValue(alarmControl.showStatusBar) === true) {
    const statusStyle = ["flex: 0 0 auto; border-top: 1px solid currentColor; padding: 2px 4px;"];
    if (alarmControl.useStatusBarBackgroundColor === undefined || getStaticValue(alarmControl.useStatusBarBackgroundColor) === true)
      appendColorStyle(statusStyle, "background-color", alarmControl.statusBarBackgroundColor);
    appendColorStyle(statusStyle, "color", alarmControl.statusBarForegroundColor);
    if (alarmControl.statusBarFont !== undefined)
      appendFont(statusStyle, alarmControl.statusBarFont.getForCulture(context.options.cultureLcid));
    html.push("<div class=\"hmi-alarm-status-bar\" role=\"status\" style=\"", ...statusStyle, "\">");
    if (!alarmControl.statusBarPanels.length)
      html.push(escapeHtml(alarmControl.statusBarText?.getText(context.options.cultureLcid) ?? "Status"));
    for (const panel of alarmControl.statusBarPanels.filter(panel => getStaticValue(panel.visible) !== false)
      .sort((left, right) => (getStaticValue(left.order) ?? 2147483647) - (getStaticValue(right.order) ?? 2147483647))) {
      html.push('<span class="hmi-alarm-status-panel" style="display:inline-block;');
      const width = getStaticValue(panel.width);
      if (getStaticValue(panel.autoSize) !== true && width !== undefined && Number.isFinite(width) && width >= 0)
        html.push(`width: ${toCss(width)}px;`);
      html.push('"');
      appendAttribute(html, "data-panel-type", panel.sourceType ?? panel.type);
      if (alarmControl.showStatusBarTooltips === undefined || getStaticValue(alarmControl.showStatusBarTooltips) === true)
        appendAttribute(html, "title", tooltipText(panel.tooltip, context.options.cultureLcid));
      html.push(">", escapeHtml(panel.text?.getDisplayText(context.options.cultureLcid) ?? panel.sourceType ?? panel.type), "</span>");
    }
    html.push("</div>");
  }
  html.push("</hmi-alarm-control>");
}

function isAlarmToolbarButtonAvailable(button: HmiAlarmToolbarButton, context: HmiHtmlConvertContext): boolean {
  return (button.enabled === undefined || resolveStaticValue(button.enabled, context, tryConvertFaceplateBooleanValue) === true) &&
    (button.active === undefined || resolveStaticValue(button.active, context, tryConvertFaceplateBooleanValue) === true);
}

function appendAlarmToolbar(html: string[], alarmControl: HmiAlarmControl, context: HmiHtmlConvertContext, position: HmiToolbarPosition,
  canToggleAutoScroll: boolean, autoScroll: boolean): void {
  const showAcknowledgeButton = getStaticValue(alarmControl.showAcknowledgeButton) === true;
  const showHelpButton = getStaticValue(alarmControl.showHelpButton) === true;
  const showToolbar = getStaticValue(alarmControl.showToolbar) === true;
  if (showToolbar || showAcknowledgeButton || showHelpButton) {
    const buttonSize = getStaticValue(alarmControl.toolbarButtonSize);
    const pixels = buttonSize === undefined ? undefined : toCss(Math.max(1, buttonSize === 0 ? 28 : buttonSize));
    const buttonSizeStyle = pixels === undefined ? undefined : `min-width: ${pixels}px; min-height: ${pixels}px;`;
    const side = position === HmiToolbarPosition.Left || position === HmiToolbarPosition.Right;
    const atTop = position === HmiToolbarPosition.Top;
    const toolbarStyle = ["flex: 0 0 auto; "];
    if (side)
      toolbarStyle.push("display:flex;flex-direction:column;max-width:45%;overflow:auto;box-sizing:border-box;",
        position === HmiToolbarPosition.Left ? "border-right: 1px solid currentColor; " : "border-left: 1px solid currentColor; ");
    else toolbarStyle.push(atTop ? "border-bottom: 1px solid currentColor; " : "border-top: 1px solid currentColor; ");
    toolbarStyle.push("padding: 2px 4px;");
    if (canToggleAutoScroll && !side)
      toolbarStyle.push("position: sticky; z-index: 1; background-color: Canvas;", atTop ? "top: 0;" : "bottom: 0;");
    if (alarmControl.useToolbarBackgroundColor === undefined || getStaticValue(alarmControl.useToolbarBackgroundColor) === true)
      appendColorStyle(toolbarStyle, "background-color", alarmControl.toolbarBackgroundColor);
    appendToolbarFontStyle(toolbarStyle, alarmControl.toolbarFont?.getForCulture(context.options.cultureLcid));
    appendColorStyle(toolbarStyle, "color", alarmControl.toolbarForegroundColor);
    html.push('<div class="hmi-alarm-toolbar" role="toolbar"');
    if (side) appendAttribute(html, "aria-orientation", "vertical");
    else if (canToggleAutoScroll) appendAttribute(html, "data-alarm-auto-scroll-toolbar", atTop ? "top" : "bottom");
    html.push(' style="', ...toolbarStyle, '">');
    if (alarmControl.toolbarButtons.length) {
      for (const button of alarmControl.toolbarButtons.filter(button => getStaticValue(button.visible) !== false)
        .sort((left, right) => (getStaticValue(left.order) ?? 2147483647) - (getStaticValue(right.order) ?? 2147483647))) {
        if (resolveStaticValue(button.beginGroup, context, tryConvertFaceplateBooleanValue) === true)
          html.push('<span class="hmi-toolbar-separator" aria-hidden="true" style="display: inline-block; height: 1.2em; border-inline-start: 1px solid currentColor; margin-inline: .35em; vertical-align: middle;"></span>');
        const isToggle = button.type === HmiAlarmToolbarButtonType.ToggleAutoScroll;
        const caption = button.caption?.getDisplayText(context.options.cultureLcid);
        const icon = caption?.trim() ? undefined : alarmToolbarIcon(button, context.options.cultureLcid);
        const tooltip = button.tooltip?.getDisplayText(context.options.cultureLcid);
        const label = tooltip?.trim() || icon?.label;
        html.push('<button type="button"');
        if (!isToggle || !canToggleAutoScroll || !isAlarmToolbarButtonAvailable(button, context)) html.push(" disabled");
        appendAttribute(html, "style", icon ? `${buttonSizeStyle ?? ""}padding: 2px;` : buttonSizeStyle);
        if (icon) appendAttribute(html, "aria-label", label);
        appendAttribute(html, "data-button-type", button.type);
        const help = button.controlId === 1 && button.sourceType === "ShowHelp" && button.customActionId === undefined;
        if (help) appendAttribute(html, "data-control-help", "true");
        if (button.customActionId === undefined && ((button.controlId === 33 && button.sourceType === "ShowAttachDBDialog") ||
            (button.controlId === 34 && button.sourceType === "DetachDBDialog")))
          appendAttribute(html, "data-alarm-backup", String(button.controlId));
        if (button.type === HmiAlarmToolbarButtonType.Unknown && Number.isInteger(button.customActionId) &&
            alarmControl.events.some(e => e.eventName === "ToolbarButtonClicked") &&
            alarmControl.toolbarButtons.filter(b => b.customActionId === button.customActionId).length === 1)
          appendAttribute(html, "data-alarm-custom-id", String(button.customActionId));
        if (button.type === HmiAlarmToolbarButtonType.LoopInAlarm) appendAttribute(html, "data-alarm-action", "loop-in");
        if (button.type === HmiAlarmToolbarButtonType.AcknowledgeSelected) appendAttribute(html, "data-alarm-action", "acknowledge");
        if (isToggle) {
          appendAttribute(html, "data-alarm-action", "auto-scroll");
          appendAttribute(html, "aria-pressed", String(autoScroll));
        }
        if (button.type === HmiAlarmToolbarButtonType.EditFilter || button.type === HmiAlarmToolbarButtonType.ConfigureSort) {
          appendAttribute(html, "data-alarm-action", button.type === HmiAlarmToolbarButtonType.ConfigureSort ? "configure-sort" : "edit-filter");
          appendAttribute(html, "data-language", String(context.options.cultureLcid ?? 1033));
          appendAttribute(html, "aria-haspopup", "dialog");
        }
        appendAttribute(html, "data-active", resolvePropertyPreview(button.active));
        appendAttribute(html, "data-enabled", resolvePropertyPreview(button.enabled));
        if (resolveStaticValue(alarmControl.showToolbarTooltips, context, tryConvertFaceplateBooleanValue) !== false)
          appendAttribute(html, "title", label);
        html.push(">", icon?.svg ?? escapeHtml(caption ?? (help ? tooltip?.trim() || "?" : button.sourceType ?? button.type)), "</button>");
      }
    } else {
      if (showAcknowledgeButton) {
        html.push('<button type="button" data-alarm-action="acknowledge" disabled');
        appendAttribute(html, "style", buttonSizeStyle);
        html.push('>Acknowledge</button>');
      }
      if (showAcknowledgeButton && showHelpButton)
        html.push(" · ");
      if (showHelpButton)
        html.push("Help");
      if (!showAcknowledgeButton && !showHelpButton)
        html.push("Toolbar");
    }
    html.push("</div>");
  }
}

function appendRadarChartControl(html: string[], radarChartControl: HmiRadarChartControl, context: HmiHtmlConvertContext): void {
  const title = radarChartControl.title?.getDisplayText(context.options.cultureLcid);
  const seriesCount = getStaticValue(radarChartControl.seriesCount);
  const categoryCount = getStaticValue(radarChartControl.categoryCount);

  html.push("<div");
  appendCommonAttributes(
    html,
    radarChartControl,
    context,
    true,
    "display: flex; flex-direction: column; overflow: hidden;",
  );
  appendAttribute(html, "data-series-count", resolvePropertyPreview(radarChartControl.seriesCount));
  appendAttribute(html, "data-category-count", resolvePropertyPreview(radarChartControl.categoryCount));
  appendAttribute(html, "data-radar-shape", resolvePropertyPreview(radarChartControl.radarShape));
  appendAttribute(html, "data-radar-shape-raw", radarChartControl.sourceRadarShape);
  appendAttribute(html, "data-chart-background", resolvePropertyPreview(radarChartControl.chartBackgroundColor));
  const gridLineStyle = getStaticValue(radarChartControl.gridLineStyle);
  appendAttribute(html, "data-grid-line-style", gridLineStyle === undefined ? undefined : HmiLineStyle[gridLineStyle]);
  appendAttribute(html, "data-grid-line-style-raw", radarChartControl.sourceGridLineStyle);
  appendAttribute(html, "data-grid-line-color", resolvePropertyPreview(radarChartControl.gridLineColor));
  appendAttribute(html, "data-banded-color", resolvePropertyPreview(radarChartControl.bandedColor));
  appendAttribute(html, "data-show-legend", resolvePropertyPreview(radarChartControl.showLegend));
  appendAttribute(html, "data-legend-position", resolvePropertyPreview(radarChartControl.legendPosition));
  appendAttribute(html, "data-legend-position-raw", radarChartControl.sourceLegendPosition);
  appendAttribute(html, "data-decimal-places", resolvePropertyPreview(radarChartControl.decimalPlaces));
  appendAttribute(html, "data-refresh-rate-seconds", resolvePropertyPreview(radarChartControl.refreshRateSeconds));
  html.push(
    "><div style=\"flex: 0 0 auto; padding: 2px 4px; border-bottom: 1px solid currentColor; font-weight: bold;\">",
    escapeHtml(title?.trim() ? title : "Radar chart"),
    "</div><div style=\"flex: 1 1 auto; display: grid; place-items: center; overflow: hidden;\">Radar data not loaded",
  );
  if (seriesCount !== undefined || categoryCount !== undefined) {
    html.push(" (");
    if (seriesCount !== undefined)
      html.push("Series: ", seriesCount.toString());
    if (seriesCount !== undefined && categoryCount !== undefined)
      html.push(" · ");
    if (categoryCount !== undefined)
      html.push("Categories: ", categoryCount.toString());
    html.push(")");
  }
  html.push("</div></div>");
}

function appendProcessDiagnosisControl(html: string[], item: HmiScreenItemBase, kind: string, label: string, context: HmiHtmlConvertContext): void {
  if (item instanceof HmiProcessDiagnosisPlcCodeViewerControl) {
    appendPlcCodeViewerControl(html, item, context);
    return;
  }
  if (item instanceof HmiProcessDiagnosisOverviewControl) {
    appendProcessDiagnosisOverviewControl(html, item, context);
    return;
  }
  if (item instanceof HmiProcessDiagnosisCriteriaAnalysisControl) {
    appendCriteriaAnalysisControl(html, item, context);
    return;
  }
  html.push("<div");
  appendCommonAttributes(html, item, context, true, "display: grid; place-items: center; overflow: hidden;");
  appendAttribute(html, "data-process-diagnosis-kind", kind);
  appendAttribute(html, "role", "region");
  appendAttribute(html, "aria-label", label);
  html.push(">", escapeHtml(label), " data not loaded</div>");
}

function appendGraphSnapshot(html: string[], snapshot: NonNullable<ReturnType<NonNullable<HmiHtmlConvertOptions["graphSnapshot"]>>>): void {
  html.push(' role="region" aria-label="', escapeHtml(snapshot.title), '"><div style="background:#eef2f5;color:#182831;font:13px/1.4 Arial,sans-serif;display:flex;flex-direction:column;height:100%;min-height:0">');
  html.push('<div style="display:flex;align-items:center;padding:4px 8px;gap:8px;background:#304b5c;color:white"><strong style="flex:1">', escapeHtml(snapshot.title), '</strong>');
  if (snapshot.openViewer) html.push('<button type="button" data-graph-open style="cursor:pointer;padding:3px 8px">PLC code ↗</button>');
  html.push('</div><div style="padding:3px 8px">', escapeHtml(snapshot.status), '</div><div style="overflow:auto;font-size:', String(snapshot.zoom), '%">');
  if (snapshot.diagramSvg) {
    // Render in an image context. Project text and SVG identifiers must never enter the host DOM.
    html.push('<img alt="', escapeHtml(snapshot.title), '" style="display:block;background:white;width:', String(snapshot.zoom),
      '%" src="data:image/svg+xml;charset=utf-8,', encodeURIComponent(snapshot.diagramSvg), '">');
  }
  for (const row of snapshot.rows) {
    html.push('<div style="padding:3px 8px;border-top:1px solid #d5dfe5;background:', row.selected ? '#cce9f7' : 'white', ';',
      row.active ? 'border-left:5px solid #168249;font-weight:bold;' : '', '">',
      row.active ? '▶ ' : '', escapeHtml(row.label), '</div>');
  }
  html.push('</div></div></div>');
}

function appendPlcCodeViewerControl(html: string[], control: HmiProcessDiagnosisPlcCodeViewerControl, context: HmiHtmlConvertContext): void {
  html.push("<div");
  appendCommonAttributes(html, control, context, true, "display: flex; flex-direction: column; overflow: hidden;");
  appendAttribute(html, "data-process-diagnosis-kind", "PlcCodeViewer");
  const graph = context.options.graphSnapshot?.(control);
  if (!graph) appendAttribute(html, "data-preview", "appearance");
  appendAttribute(html, "data-header-background-color", resolvePropertyPreview(control.headerBackgroundColor));
  appendAttribute(html, "data-header-foreground-color", resolvePropertyPreview(control.headerForegroundColor));
  appendAttribute(html, "data-header-border-color", resolvePropertyPreview(control.headerBorderColor));
  appendAttribute(html, "data-header-border-width", resolvePropertyPreview(control.headerBorderWidth));
  appendAttribute(html, "data-content-background-color", resolvePropertyPreview(control.contentBackgroundColor));
  appendAttribute(html, "data-content-foreground-color", resolvePropertyPreview(control.contentForegroundColor));
  appendAttribute(html, "data-drawing-area-background-color", resolvePropertyPreview(control.drawingAreaBackgroundColor));
  appendAttribute(html, "data-drawing-area-foreground-color", resolvePropertyPreview(control.drawingAreaForegroundColor));
  appendAttribute(html, "data-path-header-background-color", resolvePropertyPreview(control.pathHeaderBackgroundColor));
  appendAttribute(html, "data-path-header-foreground-color", resolvePropertyPreview(control.pathHeaderForegroundColor));
  appendAttribute(html, "data-show-grid-lines", resolvePropertyPreview(control.showGridLines));
  appendAttribute(html, "data-alternating-row-background-color", resolvePropertyPreview(control.alternatingRowBackgroundColor));
  appendAttribute(html, "data-grid-line-color", resolvePropertyPreview(control.gridLineColor));
  appendAttribute(html, "data-toolbar-background-color", resolvePropertyPreview(control.toolbarBackgroundColor));
  appendAttribute(html, "data-show-toolbar", resolvePropertyPreview(control.showToolbar));
  appendAttribute(html, "data-use-toolbar-background-color", resolvePropertyPreview(control.useToolbarBackgroundColor));
  appendAttribute(html, "data-toolbar-alignment", resolvePropertyPreview(control.toolbarAlignment));
  appendAttribute(html, "data-button-background-color", resolvePropertyPreview(control.buttonBackgroundColor));
  appendAttribute(html, "data-button-border-background-color", resolvePropertyPreview(control.buttonBorderBackgroundColor));
  appendAttribute(html, "data-button-border-color", resolvePropertyPreview(control.buttonBorderColor));
  appendAttribute(html, "data-button-first-gradient-color", resolvePropertyPreview(control.buttonFirstGradientColor));
  appendAttribute(html, "data-button-middle-gradient-color", resolvePropertyPreview(control.buttonMiddleGradientColor));
  appendAttribute(html, "data-button-second-gradient-color", resolvePropertyPreview(control.buttonSecondGradientColor));
  appendAttribute(html, "data-button-border-width", resolvePropertyPreview(control.buttonBorderWidth));
  appendAttribute(html, "data-button-corner-radius", resolvePropertyPreview(control.buttonCornerRadius));
  appendAttribute(html, "data-button-edge-style", resolvePropertyPreview(control.buttonEdgeStyle));
  appendAttribute(html, "data-button-back-fill-style", resolvePropertyPreview(control.buttonBackFillStyle));
  appendAttribute(html, "data-button-first-gradient-offset", resolvePropertyPreview(control.buttonFirstGradientOffset));
  appendAttribute(html, "data-button-second-gradient-offset", resolvePropertyPreview(control.buttonSecondGradientOffset));
  appendAttribute(html, "data-use-button-first-gradient", resolvePropertyPreview(control.useButtonFirstGradient));
  appendAttribute(html, "data-use-button-second-gradient", resolvePropertyPreview(control.useButtonSecondGradient));
  appendAttribute(html, "data-header-border-background-color", resolvePropertyPreview(control.headerBorderBackgroundColor));
  appendAttribute(html, "data-header-corner-radius", resolvePropertyPreview(control.headerCornerRadius));
  appendAttribute(html, "data-header-back-fill-style", resolvePropertyPreview(control.headerBackFillStyle));
  appendAttribute(html, "data-header-edge-style", resolvePropertyPreview(control.headerEdgeStyle));
  appendAttribute(html, "data-header-first-gradient-color", resolvePropertyPreview(control.headerFirstGradientColor));
  appendAttribute(html, "data-header-middle-gradient-color", resolvePropertyPreview(control.headerMiddleGradientColor));
  appendAttribute(html, "data-header-second-gradient-color", resolvePropertyPreview(control.headerSecondGradientColor));
  appendAttribute(html, "data-header-first-gradient-offset", resolvePropertyPreview(control.headerFirstGradientOffset));
  appendAttribute(html, "data-header-second-gradient-offset", resolvePropertyPreview(control.headerSecondGradientOffset));
  appendAttribute(html, "data-use-header-first-gradient", resolvePropertyPreview(control.useHeaderFirstGradient));
  appendAttribute(html, "data-use-header-second-gradient", resolvePropertyPreview(control.useHeaderSecondGradient));
  if (graph) return appendGraphSnapshot(html, graph);
  html.push(' role="region" aria-label="PLC code viewer"><div>PLC code viewer appearance preview; PLC code viewer data not loaded</div>');
  const sample = (kind: string, label: string, background: HmiProperty<HmiColor> | undefined, foreground: HmiProperty<HmiColor> | undefined, additionalStyle = "", font?: HmiFont) => {
    const style = ["padding: 2px 4px;"];
    appendColorStyle(style, "background-color", background);
    appendColorStyle(style, "color", foreground);
    if (font) appendFont(style, font.getForCulture(context.options.cultureLcid));
    style.push(additionalStyle);
    html.push('<div data-appearance-sample="', kind, '" style="', style.join(""), '">', label, "</div>");
  };
  sample("path-header", "Path header appearance", control.pathHeaderBackgroundColor, control.pathHeaderForegroundColor);
  sample("drawing", "Drawing area appearance", control.drawingAreaBackgroundColor, control.drawingAreaForegroundColor, "", control.contentFont);
  const header: string[] = [];
  appendColorStyle(header, "border-color", control.headerBorderColor);
  appendHeaderBorderWidth(header, control.headerBorderWidth);
  const headerRadius = getStaticValue(control.headerCornerRadius);
  if (headerRadius !== undefined && Number.isFinite(headerRadius) && headerRadius >= 0) header.push(`border-radius: ${toCss(headerRadius)}px;`);
  appendColorGradientStyle(header, createColorGradient({
    backgroundColor: control.headerBackgroundColor, firstGradientColor: control.headerFirstGradientColor, firstGradientOffset: control.headerFirstGradientOffset,
    middleGradientColor: control.headerMiddleGradientColor, secondGradientColor: control.headerSecondGradientColor, secondGradientOffset: control.headerSecondGradientOffset,
    useFirstGradient: control.useHeaderFirstGradient, useSecondGradient: control.useHeaderSecondGradient,
  }));
  sample("table-header", "Table header appearance", control.headerBackgroundColor, control.headerForegroundColor, header.join(""), control.headerFont);
  const grid: string[] = [];
  if (getStaticValue(control.showGridLines)) {
    grid.push("border-bottom: 1px solid currentColor;");
    appendColorStyle(grid, "border-bottom-color", control.gridLineColor);
  }
  sample("content", "Table content appearance", control.contentBackgroundColor, control.contentForegroundColor, grid.join(""), control.contentFont);
  sample("alternate", "Alternate row appearance", control.alternatingRowBackgroundColor ?? control.contentBackgroundColor, control.contentForegroundColor, grid.join(""), control.contentFont);
  if (getStaticValue(control.showToolbar) !== false)
    sample("toolbar", "Toolbar background appearance", getStaticValue(control.useToolbarBackgroundColor) !== false ? control.toolbarBackgroundColor : undefined, undefined);
  const button: string[] = [];
  appendColorStyle(button, "background-color", control.buttonBackgroundColor);
  appendColorStyle(button, "border-color", control.buttonBorderColor);
  appendHeaderBorderWidth(button, control.buttonBorderWidth);
  const radius = getStaticValue(control.buttonCornerRadius);
  if (radius !== undefined && Number.isFinite(radius) && radius >= 0) button.push(`border-radius: ${toCss(radius)}px;`);
  appendColorGradientStyle(button, createColorGradient({
    backgroundColor: control.buttonBackgroundColor, firstGradientColor: control.buttonFirstGradientColor, firstGradientOffset: control.buttonFirstGradientOffset,
    middleGradientColor: control.buttonMiddleGradientColor, secondGradientColor: control.buttonSecondGradientColor, secondGradientOffset: control.buttonSecondGradientOffset,
    useFirstGradient: control.useButtonFirstGradient, useSecondGradient: control.useButtonSecondGradient,
  }));
  sample("button", "Button appearance", undefined, undefined, button.join(""));
  html.push("</div>");
}

function appendProcessDiagnosisOverviewControl(html: string[], control: HmiProcessDiagnosisOverviewControl, context: HmiHtmlConvertContext): void {
  html.push("<div");
  appendCommonAttributes(html, control, context, true, "display: flex; flex-direction: column; overflow: hidden;");
  appendAttribute(html, "data-process-diagnosis-kind", "Overview");
  appendAttribute(html, "data-preview", "appearance");
  appendAttribute(html, "data-header-background-color", resolvePropertyPreview(control.headerBackgroundColor));
  appendAttribute(html, "data-header-foreground-color", resolvePropertyPreview(control.headerForegroundColor));
  appendAttribute(html, "data-content-background-color", resolvePropertyPreview(control.contentBackgroundColor));
  appendAttribute(html, "data-content-foreground-color", resolvePropertyPreview(control.contentForegroundColor));
  appendAttribute(html, "data-output-grid-line-color", resolvePropertyPreview(control.outputGridLineColor));
  appendAttribute(html, "data-output-label-foreground-color", resolvePropertyPreview(control.outputLabelForegroundColor));
  appendAttribute(html, "data-error-icon-background-color", resolvePropertyPreview(control.errorIconBackgroundColor));
  appendAttribute(html, "data-info-icon-background-color", resolvePropertyPreview(control.infoIconBackgroundColor));
  appendAttribute(html, "data-toolbar-background-color", resolvePropertyPreview(control.toolbarBackgroundColor));
  appendAttribute(html, "data-use-toolbar-background-color", resolvePropertyPreview(control.useToolbarBackgroundColor));
  appendAttribute(html, "data-show-message-view-button", resolvePropertyPreview(control.showMessageViewButton));
  appendAttribute(html, "data-button-background-color", resolvePropertyPreview(control.buttonBackgroundColor));
  appendAttribute(html, "data-button-border-background-color", resolvePropertyPreview(control.buttonBorderBackgroundColor));
  appendAttribute(html, "data-button-border-color", resolvePropertyPreview(control.buttonBorderColor));
  appendAttribute(html, "data-button-first-gradient-color", resolvePropertyPreview(control.buttonFirstGradientColor));
  appendAttribute(html, "data-button-middle-gradient-color", resolvePropertyPreview(control.buttonMiddleGradientColor));
  appendAttribute(html, "data-button-second-gradient-color", resolvePropertyPreview(control.buttonSecondGradientColor));
  appendAttribute(html, "data-button-border-width", resolvePropertyPreview(control.buttonBorderWidth));
  appendAttribute(html, "data-button-corner-radius", resolvePropertyPreview(control.buttonCornerRadius));
  appendAttribute(html, "data-button-edge-style", resolvePropertyPreview(control.buttonEdgeStyle));
  appendAttribute(html, "data-button-back-fill-style", resolvePropertyPreview(control.buttonBackFillStyle));
  appendAttribute(html, "data-button-first-gradient-offset", resolvePropertyPreview(control.buttonFirstGradientOffset));
  appendAttribute(html, "data-button-second-gradient-offset", resolvePropertyPreview(control.buttonSecondGradientOffset));
  appendAttribute(html, "data-use-button-first-gradient", resolvePropertyPreview(control.useButtonFirstGradient));
  appendAttribute(html, "data-use-button-second-gradient", resolvePropertyPreview(control.useButtonSecondGradient));
  html.push(' role="region" aria-label="Process diagnosis overview"><div>Process diagnosis overview appearance preview; Process diagnosis data not loaded</div>');
  const sample = (kind: string, label: string, background: HmiProperty<HmiColor> | undefined, foreground: HmiProperty<HmiColor> | undefined, additionalStyle = "", font?: HmiFont) => {
    const style = ["padding: 2px 4px;"];
    appendColorStyle(style, "background-color", background);
    appendColorStyle(style, "color", foreground);
    if (font) appendFont(style, font.getForCulture(context.options.cultureLcid));
    style.push(additionalStyle);
    html.push('<div data-appearance-sample="', kind, '" style="', style.join(""), '">', label, "</div>");
  };
  sample("header", "Header appearance", control.headerBackgroundColor, control.headerForegroundColor, "", control.headerFont);
  const outputGrid: string[] = [];
  if (control.outputGridLineColor !== undefined) {
    outputGrid.push("border-bottom: 1px solid currentColor;");
    appendColorStyle(outputGrid, "border-bottom-color", control.outputGridLineColor);
  }
  sample("output", "Output appearance", control.contentBackgroundColor, control.contentForegroundColor, outputGrid.join(""), control.contentFont);
  sample("output-label", "Output label appearance", control.contentBackgroundColor, control.outputLabelForegroundColor, "", control.contentFont);
  sample("error-icon", "Error icon background", control.errorIconBackgroundColor, undefined);
  sample("info-icon", "Information icon background", control.infoIconBackgroundColor, undefined);
  sample("toolbar", "Toolbar background appearance", getStaticValue(control.useToolbarBackgroundColor) !== false ? control.toolbarBackgroundColor : undefined, undefined);
  const button: string[] = [];
  appendColorStyle(button, "background-color", control.buttonBackgroundColor);
  appendColorStyle(button, "border-color", control.buttonBorderColor);
  appendHeaderBorderWidth(button, control.buttonBorderWidth);
  const radius = getStaticValue(control.buttonCornerRadius);
  if (radius !== undefined && Number.isFinite(radius) && radius >= 0) button.push(`border-radius: ${toCss(radius)}px;`);
  appendColorGradientStyle(button, createColorGradient({
    backgroundColor: control.buttonBackgroundColor, firstGradientColor: control.buttonFirstGradientColor, firstGradientOffset: control.buttonFirstGradientOffset,
    middleGradientColor: control.buttonMiddleGradientColor, secondGradientColor: control.buttonSecondGradientColor, secondGradientOffset: control.buttonSecondGradientOffset,
    useFirstGradient: control.useButtonFirstGradient, useSecondGradient: control.useButtonSecondGradient,
  }));
  sample("button", "Button appearance", undefined, undefined, button.join(""));
  html.push("</div>");
}

function appendCriteriaAnalysisControl(html: string[], criteria: HmiProcessDiagnosisCriteriaAnalysisControl, context: HmiHtmlConvertContext): void {
  html.push("<div");
  appendCommonAttributes(html, criteria, context, true, "display: flex; flex-direction: column; overflow: hidden;");
  appendAttribute(html, "data-process-diagnosis-kind", "CriteriaAnalysis");
  appendAttribute(html, "data-header-border-background-color", resolvePropertyPreview(criteria.headerBorderBackgroundColor));
  appendAttribute(html, "data-header-corner-radius", resolvePropertyPreview(criteria.headerCornerRadius));
  appendAttribute(html, "data-header-back-fill-style", resolvePropertyPreview(criteria.headerBackFillStyle));
  appendAttribute(html, "data-header-edge-style", resolvePropertyPreview(criteria.headerEdgeStyle));
  appendAttribute(html, "data-header-first-gradient-color", resolvePropertyPreview(criteria.headerFirstGradientColor));
  appendAttribute(html, "data-header-middle-gradient-color", resolvePropertyPreview(criteria.headerMiddleGradientColor));
  appendAttribute(html, "data-header-second-gradient-color", resolvePropertyPreview(criteria.headerSecondGradientColor));
  appendAttribute(html, "data-header-first-gradient-offset", resolvePropertyPreview(criteria.headerFirstGradientOffset));
  appendAttribute(html, "data-header-second-gradient-offset", resolvePropertyPreview(criteria.headerSecondGradientOffset));
  appendAttribute(html, "data-use-header-first-gradient", resolvePropertyPreview(criteria.useHeaderFirstGradient));
  appendAttribute(html, "data-use-header-second-gradient", resolvePropertyPreview(criteria.useHeaderSecondGradient));
  appendAttribute(html, "data-show-grid-lines", resolvePropertyPreview(criteria.showGridLines));
  appendAttribute(html, "data-show-column-headings", resolvePropertyPreview(criteria.showColumnHeadings));
  appendAttribute(html, "data-grid-line-color", resolvePropertyPreview(criteria.gridLineColor));
  appendAttribute(html, "data-alternating-row-background-color", resolvePropertyPreview(criteria.alternatingRowBackgroundColor));
  html.push(' role="region" aria-label="Criteria analysis"><div>Criteria analysis appearance preview; diagnostic data not loaded</div>');
  if (criteria.showColumnHeadings === undefined || getStaticValue(criteria.showColumnHeadings)) {
    const header = ["padding: 2px 4px;"];
    appendColorStyle(header, "background-color", criteria.headerBackgroundColor);
    appendColorStyle(header, "color", criteria.headerForegroundColor);
    appendColorStyle(header, "border-color", criteria.headerBorderColor);
    const width = getStaticValue(criteria.headerBorderWidth);
    if (width !== undefined && Number.isFinite(width) && width >= 0) header.push(`border-width: ${toCss(width)}px; border-style: solid;`);
    const radius = getStaticValue(criteria.headerCornerRadius);
    if (radius !== undefined && Number.isFinite(radius) && radius >= 0) header.push(`border-radius: ${toCss(radius)}px;`);
    appendColorGradientStyle(header, createColorGradient({
      backgroundColor: criteria.headerBackgroundColor, firstGradientColor: criteria.headerFirstGradientColor, firstGradientOffset: criteria.headerFirstGradientOffset,
      middleGradientColor: criteria.headerMiddleGradientColor, secondGradientColor: criteria.headerSecondGradientColor, secondGradientOffset: criteria.headerSecondGradientOffset,
      useFirstGradient: criteria.useHeaderFirstGradient, useSecondGradient: criteria.useHeaderSecondGradient,
    }));
    if (criteria.headerFont) appendFont(header, criteria.headerFont.getForCulture(context.options.cultureLcid));
    html.push('<div data-appearance-sample="header" style="', header.join(""), '">Header appearance</div>');
  }
  for (let alternate = 0; alternate < 2; alternate++) {
    const content = ["padding: 2px 4px;"];
    appendColorStyle(content, "background-color", alternate === 1 ? criteria.alternatingRowBackgroundColor ?? criteria.contentBackgroundColor : criteria.contentBackgroundColor);
    appendColorStyle(content, "color", criteria.contentForegroundColor);
    if (criteria.contentFont) appendFont(content, criteria.contentFont.getForCulture(context.options.cultureLcid));
    if (getStaticValue(criteria.showGridLines)) {
      content.push("border-bottom: 1px solid currentColor;");
      appendColorStyle(content, "border-bottom-color", criteria.gridLineColor);
    }
    html.push('<div data-appearance-sample="', alternate === 1 ? "alternate" : "content", '" style="', content.join(""), '">', alternate === 1 ? "Alternate row appearance" : "Content appearance", "</div>");
  }
  html.push("</div>");
}

function appendGraphOverviewControl(html: string[], control: HmiProcessDiagnosisGraphOverviewControl, context: HmiHtmlConvertContext): void {
  html.push("<div");
  appendCommonAttributes(html, control, context, true, "display: flex; flex-direction: column; overflow: hidden;");
  appendAttribute(html, "data-process-diagnosis-kind", "GraphOverview");
  const graph = context.options.graphSnapshot?.(control);
  if (!graph) appendAttribute(html, "data-preview", "appearance");
  appendAttribute(html, "data-header-background-color", resolvePropertyPreview(control.headerBackgroundColor));
  appendAttribute(html, "data-header-foreground-color", resolvePropertyPreview(control.headerForegroundColor));
  appendAttribute(html, "data-content-background-color", resolvePropertyPreview(control.contentBackgroundColor));
  appendAttribute(html, "data-content-foreground-color", resolvePropertyPreview(control.contentForegroundColor));
  appendAttribute(html, "data-error-color", resolvePropertyPreview(control.errorColor));
  appendAttribute(html, "data-highlight-color", resolvePropertyPreview(control.highlightColor));
  appendAttribute(html, "data-selected-step-color", resolvePropertyPreview(control.selectedStepColor));
  appendAttribute(html, "data-separator-color", resolvePropertyPreview(control.separatorColor));
  appendAttribute(html, "data-toolbar-background-color", resolvePropertyPreview(control.toolbarBackgroundColor));
  appendAttribute(html, "data-use-toolbar-background-color", resolvePropertyPreview(control.useToolbarBackgroundColor));
  appendAttribute(html, "data-show-message-view-button", resolvePropertyPreview(control.showMessageViewButton));
  appendAttribute(html, "data-show-plc-code-view-button", resolvePropertyPreview(control.showPlcCodeViewButton));
  appendAttribute(html, "data-show-step-button", resolvePropertyPreview(control.showStepButton));
  appendAttribute(html, "data-button-background-color", resolvePropertyPreview(control.buttonBackgroundColor));
  appendAttribute(html, "data-button-border-background-color", resolvePropertyPreview(control.buttonBorderBackgroundColor));
  appendAttribute(html, "data-button-border-color", resolvePropertyPreview(control.buttonBorderColor));
  appendAttribute(html, "data-button-first-gradient-color", resolvePropertyPreview(control.buttonFirstGradientColor));
  appendAttribute(html, "data-button-middle-gradient-color", resolvePropertyPreview(control.buttonMiddleGradientColor));
  appendAttribute(html, "data-button-second-gradient-color", resolvePropertyPreview(control.buttonSecondGradientColor));
  appendAttribute(html, "data-button-border-width", resolvePropertyPreview(control.buttonBorderWidth));
  appendAttribute(html, "data-button-corner-radius", resolvePropertyPreview(control.buttonCornerRadius));
  appendAttribute(html, "data-button-edge-style", resolvePropertyPreview(control.buttonEdgeStyle));
  appendAttribute(html, "data-button-back-fill-style", resolvePropertyPreview(control.buttonBackFillStyle));
  appendAttribute(html, "data-button-first-gradient-offset", resolvePropertyPreview(control.buttonFirstGradientOffset));
  appendAttribute(html, "data-button-second-gradient-offset", resolvePropertyPreview(control.buttonSecondGradientOffset));
  appendAttribute(html, "data-use-button-first-gradient", resolvePropertyPreview(control.useButtonFirstGradient));
  appendAttribute(html, "data-use-button-second-gradient", resolvePropertyPreview(control.useButtonSecondGradient));
  appendAttribute(html, "data-associated-graph-db-tag-source-id", control.associatedGraphDbTagSourceId);
  appendAttribute(html, "data-associated-graph-db-tag-name", control.associatedGraphDbTagName);
  if (graph) return appendGraphSnapshot(html, graph);
  html.push(' role="region" aria-label="Graph overview"><div>GRAPH overview appearance preview; Graph diagnostics not loaded</div>');
  const sample = (kind: string, label: string, background: HmiProperty<HmiColor> | undefined, foreground: HmiProperty<HmiColor> | undefined, additionalStyle = "", font?: HmiFont) => {
    const style = ["padding: 2px 4px;"];
    appendColorStyle(style, "background-color", background);
    appendColorStyle(style, "color", foreground);
    if (font) appendFont(style, font.getForCulture(context.options.cultureLcid));
    style.push(additionalStyle);
    html.push('<div data-appearance-sample="', kind, '" style="', style.join(""), '">', label, "</div>");
  };
  sample("path-header", "Path header appearance", control.headerBackgroundColor, control.headerForegroundColor, "", control.headerFont);
  sample("step", "Step appearance", control.contentBackgroundColor, control.contentForegroundColor, "", control.contentFont);
  sample("error", "Error color palette", control.errorColor, undefined);
  sample("highlight", "Highlight color palette", control.highlightColor, undefined);
  sample("selected-step", "Selected step color palette", control.selectedStepColor, undefined);
  sample("separator", "Separator color palette", control.separatorColor, undefined);
  sample("toolbar", "Toolbar background appearance", getStaticValue(control.useToolbarBackgroundColor) !== false ? control.toolbarBackgroundColor : undefined, undefined);
  const button: string[] = [];
  appendColorStyle(button, "background-color", control.buttonBackgroundColor);
  appendColorStyle(button, "border-color", control.buttonBorderColor);
  appendHeaderBorderWidth(button, control.buttonBorderWidth);
  const radius = getStaticValue(control.buttonCornerRadius);
  if (radius !== undefined && Number.isFinite(radius) && radius >= 0) button.push(`border-radius: ${toCss(radius)}px;`);
  appendColorGradientStyle(button, createColorGradient({
    backgroundColor: control.buttonBackgroundColor, firstGradientColor: control.buttonFirstGradientColor, firstGradientOffset: control.buttonFirstGradientOffset,
    middleGradientColor: control.buttonMiddleGradientColor, secondGradientColor: control.buttonSecondGradientColor, secondGradientOffset: control.buttonSecondGradientOffset,
    useFirstGradient: control.useButtonFirstGradient, useSecondGradient: control.useButtonSecondGradient,
  }));
  sample("button", "Button appearance", undefined, undefined, button.join(""));
  html.push("</div>");
}

function appendSystemDiagnosisAppearance(html: string[], control: HmiSystemDiagnosisAppearance, context: HmiHtmlConvertContext): void {
  html.push('<div data-system-diagnosis-appearance="true" data-preview="appearance"');
  appendAttribute(html,"data-information-area-background-color",resolvePropertyPreview(control.informationAreaBackgroundColor));
  appendAttribute(html,"data-information-area-foreground-color",resolvePropertyPreview(control.informationAreaForegroundColor));
  appendAttribute(html,"data-error-background-color",resolvePropertyPreview(control.errorBackgroundColor));
  appendAttribute(html,"data-error-foreground-color",resolvePropertyPreview(control.errorForegroundColor));
  appendAttribute(html,"data-information-area-focus-color",resolvePropertyPreview(control.informationAreaFocusColor));
  appendAttribute(html,"data-information-area-focus-width",resolvePropertyPreview(control.informationAreaFocusWidth));
  appendAttribute(html,"data-information-area-font-reference-device-size",resolvePropertyPreview(control.informationAreaFontReferenceDeviceSize));
  appendAttribute(html,"data-selection-background-color",resolvePropertyPreview(control.selectionBackgroundColor));
  appendAttribute(html,"data-selection-foreground-color",resolvePropertyPreview(control.selectionForegroundColor));
  appendAttribute(html,"data-show-grid-lines",resolvePropertyPreview(control.showGridLines));
  appendAttribute(html,"data-header-background-color",resolvePropertyPreview(control.headerBackgroundColor));
  appendAttribute(html,"data-header-foreground-color",resolvePropertyPreview(control.headerForegroundColor));
  appendAttribute(html,"data-navigation-font-reference-device-size",resolvePropertyPreview(control.navigationFontReferenceDeviceSize));
  appendAttribute(html,"data-navigation-foreground-color",resolvePropertyPreview(control.navigationForegroundColor));
  appendAttribute(html,"data-show-navigation-buttons",resolvePropertyPreview(control.showNavigationButtons));
  appendAttribute(html,"data-use-toolbar-background-color",resolvePropertyPreview(control.useToolbarBackgroundColor));
  appendAttribute(html,"data-alternating-row-background-color",resolvePropertyPreview(control.alternatingRowBackgroundColor));
  appendAttribute(html,"data-grid-line-color",resolvePropertyPreview(control.gridLineColor));
  appendAttribute(html,"data-toolbar-alignment",resolvePropertyPreview(control.toolbarAlignment));
  appendAttribute(html,"data-toolbar-background-color",resolvePropertyPreview(control.toolbarBackgroundColor));
  appendAttribute(html,"data-header-font-reference-device-size",resolvePropertyPreview(control.headerFontReferenceDeviceSize));
  appendAttribute(html,"data-button-background-color",resolvePropertyPreview(control.buttonBackgroundColor));
  appendAttribute(html,"data-button-border-background-color",resolvePropertyPreview(control.buttonBorderBackgroundColor));
  appendAttribute(html,"data-button-border-color",resolvePropertyPreview(control.buttonBorderColor));
  appendAttribute(html,"data-button-first-gradient-color",resolvePropertyPreview(control.buttonFirstGradientColor));
  appendAttribute(html,"data-button-middle-gradient-color",resolvePropertyPreview(control.buttonMiddleGradientColor));
  appendAttribute(html,"data-button-second-gradient-color",resolvePropertyPreview(control.buttonSecondGradientColor));
  appendAttribute(html,"data-button-border-width",resolvePropertyPreview(control.buttonBorderWidth));
  appendAttribute(html,"data-button-corner-radius",resolvePropertyPreview(control.buttonCornerRadius));
  appendAttribute(html,"data-button-edge-style",resolvePropertyPreview(control.buttonEdgeStyle));
  appendAttribute(html,"data-button-back-fill-style",resolvePropertyPreview(control.buttonBackFillStyle));
  appendAttribute(html,"data-button-first-gradient-offset",resolvePropertyPreview(control.buttonFirstGradientOffset));
  appendAttribute(html,"data-button-second-gradient-offset",resolvePropertyPreview(control.buttonSecondGradientOffset));
  appendAttribute(html,"data-use-button-first-gradient",resolvePropertyPreview(control.useButtonFirstGradient));
  appendAttribute(html,"data-use-button-second-gradient",resolvePropertyPreview(control.useButtonSecondGradient));
  appendAttribute(html,"data-header-border-color",resolvePropertyPreview(control.headerBorderColor));
  appendAttribute(html,"data-header-border-width",resolvePropertyPreview(control.headerBorderWidth));
  appendAttribute(html,"data-header-border-background-color",resolvePropertyPreview(control.headerBorderBackgroundColor));
  appendAttribute(html,"data-header-corner-radius",resolvePropertyPreview(control.headerCornerRadius));
  appendAttribute(html,"data-header-back-fill-style",resolvePropertyPreview(control.headerBackFillStyle));
  appendAttribute(html,"data-header-edge-style",resolvePropertyPreview(control.headerEdgeStyle));
  appendAttribute(html,"data-header-first-gradient-color",resolvePropertyPreview(control.headerFirstGradientColor));
  appendAttribute(html,"data-header-middle-gradient-color",resolvePropertyPreview(control.headerMiddleGradientColor));
  appendAttribute(html,"data-header-second-gradient-color",resolvePropertyPreview(control.headerSecondGradientColor));
  appendAttribute(html,"data-header-first-gradient-offset",resolvePropertyPreview(control.headerFirstGradientOffset));
  appendAttribute(html,"data-header-second-gradient-offset",resolvePropertyPreview(control.headerSecondGradientOffset));
  appendAttribute(html,"data-use-header-first-gradient",resolvePropertyPreview(control.useHeaderFirstGradient));
  appendAttribute(html,"data-use-header-second-gradient",resolvePropertyPreview(control.useHeaderSecondGradient));
  html.push("><div>System diagnostics appearance preview</div>");
  const sample=(kind:string,label:string,background:HmiProperty<HmiColor>|undefined,foreground:HmiProperty<HmiColor>|undefined,extra="")=>{
    const style=["padding: 2px 4px;"];appendColorStyle(style,"background-color",background);appendColorStyle(style,"color",foreground);style.push(extra);
    html.push('<div data-appearance-sample="',kind,'" style="',style.join(""),'">',label,"</div>");
  };
  const grid:string[]=[];
  if(getStaticValue(control.showGridLines)){grid.push("border-bottom: 1px solid currentColor;");appendColorStyle(grid,"border-bottom-color",control.gridLineColor);}
  sample("information","Information area appearance",control.informationAreaBackgroundColor,control.informationAreaForegroundColor,grid.join(""));
  sample("alternate","Alternate row appearance",control.alternatingRowBackgroundColor??control.informationAreaBackgroundColor,control.informationAreaForegroundColor,grid.join(""));
  sample("error","Error text appearance",control.errorBackgroundColor,control.errorForegroundColor);
  sample("selection","Selection appearance",control.selectionBackgroundColor,control.selectionForegroundColor);
  sample("focus-frame","Focus frame color palette",control.informationAreaFocusColor,undefined);
  sample("navigation","Navigation path text appearance",undefined,control.navigationForegroundColor);
  sample("toolbar","Toolbar background appearance",getStaticValue(control.useToolbarBackgroundColor)!==false?control.toolbarBackgroundColor:undefined,undefined);
  const header:string[]=[];appendColorStyle(header,"background-color",control.headerBackgroundColor);appendColorStyle(header,"border-color",control.headerBorderColor);appendHeaderBorderWidth(header,control.headerBorderWidth);
  const headerRadius=getStaticValue(control.headerCornerRadius);if(headerRadius!==undefined&&Number.isFinite(headerRadius)&&headerRadius>=0)header.push(`border-radius: ${toCss(headerRadius)}px;`);
  appendColorGradientStyle(header,createColorGradient({backgroundColor:control.headerBackgroundColor,firstGradientColor:control.headerFirstGradientColor,firstGradientOffset:control.headerFirstGradientOffset,middleGradientColor:control.headerMiddleGradientColor,secondGradientColor:control.headerSecondGradientColor,secondGradientOffset:control.headerSecondGradientOffset,useFirstGradient:control.useHeaderFirstGradient,useSecondGradient:control.useHeaderSecondGradient}));
  sample("header","Header appearance",undefined,control.headerForegroundColor,header.join(""));
  const button:string[]=[];appendColorStyle(button,"background-color",control.buttonBackgroundColor);appendColorStyle(button,"border-color",control.buttonBorderColor);appendHeaderBorderWidth(button,control.buttonBorderWidth);
  const buttonRadius=getStaticValue(control.buttonCornerRadius);if(buttonRadius!==undefined&&Number.isFinite(buttonRadius)&&buttonRadius>=0)button.push(`border-radius: ${toCss(buttonRadius)}px;`);
  appendColorGradientStyle(button,createColorGradient({backgroundColor:control.buttonBackgroundColor,firstGradientColor:control.buttonFirstGradientColor,firstGradientOffset:control.buttonFirstGradientOffset,middleGradientColor:control.buttonMiddleGradientColor,secondGradientColor:control.buttonSecondGradientColor,secondGradientOffset:control.buttonSecondGradientOffset,useFirstGradient:control.useButtonFirstGradient,useSecondGradient:control.useButtonSecondGradient}));
  sample("button","Button appearance",undefined,undefined,button.join(""));
  html.push("</div>");
}

function appendSystemDiagnosisControl(
  html: string[],
  systemDiagnosisControl: HmiSystemDiagnosisControl,
  context: HmiHtmlConvertContext,
): void {
    const viewType = getStaticValue(systemDiagnosisControl.viewType);
    const nativeTitle = viewType === undefined ? undefined : ['System diagnostics', 'Diagnostics matrix', 'Distributed I/O diagnostics', 'Script diagnostics'][viewType];
    const title = nativeTitle ?? (systemDiagnosisControl.viewKind === HmiSystemDiagnosisViewKind.DiagnosticsList
    ? "Diagnostics list"
    : systemDiagnosisControl.viewKind === HmiSystemDiagnosisViewKind.DiagnosticsViewer
      ? "Diagnostics viewer"
      : systemDiagnosisControl.viewKind === HmiSystemDiagnosisViewKind.AutomaticEventSummary
        ? "Automatic diagnostic event summary"
          : "System diagnostics");

  html.push("<div");
  appendCommonAttributes(
    html,
    systemDiagnosisControl,
    context,
    true,
    "display: flex; flex-direction: column; overflow: hidden;",
  );
  appendAttribute(html, "data-view-kind", systemDiagnosisControl.viewKind);
  appendAttribute(html, "data-diagnosis-view-type", viewType === undefined ? undefined : HmiSystemDiagnosisViewType[viewType] ?? String(viewType));
  appendAttribute(html, "data-column-header-type", resolvePropertyPreview(systemDiagnosisControl.columnHeaderType));
  appendAttribute(html, "data-row-header-type", resolvePropertyPreview(systemDiagnosisControl.rowHeaderType));
  appendAttribute(html, "data-show-toolbar", resolvePropertyPreview(systemDiagnosisControl.showToolbar));
  appendAttribute(html, "data-show-status-bar", resolvePropertyPreview(systemDiagnosisControl.showStatusBar));
  appendAttribute(html, "data-allow-sort", resolvePropertyPreview(systemDiagnosisControl.allowSortByColumn));
  appendAttribute(html, "data-allow-filter-by-column", resolvePropertyPreview(systemDiagnosisControl.allowFilterByColumn));
  appendAttribute(html, "data-allow-column-resize", resolvePropertyPreview(systemDiagnosisControl.allowColumnResize));
  appendAttribute(html, "data-allow-column-reorder", resolvePropertyPreview(systemDiagnosisControl.allowColumnReorder));
  appendAttribute(html, "data-grid-selection-mode", resolvePropertyPreview(systemDiagnosisControl.gridSelectionMode));
  appendAttribute(html, "data-select-full-row", resolvePropertyPreview(systemDiagnosisControl.selectFullRow));
  appendAttribute(html, "data-selection-border-color", resolvePropertyPreview(systemDiagnosisControl.selectionBorderColor));
  appendAttribute(html, "data-selection-border-width", resolvePropertyPreview(systemDiagnosisControl.selectionBorderWidth));
  appendAttribute(html, "data-row-height", resolvePropertyPreview(systemDiagnosisControl.rowHeight));
  appendAttribute(html, "data-grid-line-width", resolvePropertyPreview(systemDiagnosisControl.gridLineWidth));
  appendAttribute(html, "data-grid-line-visibility", resolvePropertyPreview(systemDiagnosisControl.gridLineVisibility));
  appendAttribute(html, "data-horizontal-scroll-bar-visibility", resolvePropertyPreview(systemDiagnosisControl.horizontalScrollBarVisibility));
  appendAttribute(html, "data-vertical-scroll-bar-visibility", resolvePropertyPreview(systemDiagnosisControl.verticalScrollBarVisibility));
  html.push("><div style=\"flex: 0 0 auto; padding: 2px 4px; border-bottom: 1px solid currentColor; font-weight: bold;\">", escapeHtml(title), "</div>");
  if (systemDiagnosisControl.appearance) appendSystemDiagnosisAppearance(html,systemDiagnosisControl.appearance,context);
  const bar = (role: string, background: HmiProperty<HmiColor> | undefined, foreground: HmiProperty<HmiColor> | undefined, font: HmiFont | undefined, text: string) => {
    const style = ["flex: 0 0 auto; padding: 2px 4px;"];
    appendColorStyle(style, "background-color", background); appendColorStyle(style, "color", foreground);
    if (font) appendFont(style, font.getForCulture(context.options.cultureLcid));
    html.push('<div role="', role, '" style="', style.join(""), '">', text, '</div>');
  };
  if (getStaticValue(systemDiagnosisControl.showToolbar) === true)
    bar("toolbar", systemDiagnosisControl.toolbarBackgroundColor, systemDiagnosisControl.toolbarForegroundColor, systemDiagnosisControl.toolbarFont, "Diagnostic commands not loaded");
  const content = [systemDiagnosisControl.configuredRows ? "flex:1;overflow:auto;" : "flex: 1 1 auto; overflow: hidden;"];
  appendParameterScrollStyle(content, "x", systemDiagnosisControl.horizontalScrollBarVisibility);
  appendParameterScrollStyle(content, "y", systemDiagnosisControl.verticalScrollBarVisibility);
  appendColorStyle(content, "background-color", systemDiagnosisControl.contentBackgroundColor); appendColorStyle(content, "color", systemDiagnosisControl.contentForegroundColor);
  if (systemDiagnosisControl.contentFont) appendFont(content, systemDiagnosisControl.contentFont.getForCulture(context.options.cultureLcid));
  html.push('<div style="', content.join(""), '">');
  const columns = systemDiagnosisControl.columnDefinitions.filter(column => getStaticValue(column.visible) !== false)
    .slice().sort((a, b) => (getStaticValue(a.order) ?? Number.MAX_SAFE_INTEGER) - (getStaticValue(b.order) ?? Number.MAX_SAFE_INTEGER));
  if (!columns.length) html.push("Diagnostic data not loaded");
  else {
    const width = getStaticValue(systemDiagnosisControl.gridLineWidth) ?? 1;
    const grid = [`border: ${Number.isFinite(width) && width >= 0 ? toCss(width) : "1"}px solid currentColor;`];
    appendColorStyle(grid, "border-color", systemDiagnosisControl.gridLineColor);
    const header = [...grid]; appendColorStyle(header, "background-color", systemDiagnosisControl.headerBackgroundColor);
    appendColorStyle(header, "color", systemDiagnosisControl.headerForegroundColor); appendColorStyle(header, "border-color", systemDiagnosisControl.headerBorderColor);
    if (systemDiagnosisControl.headerFont) appendFont(header, systemDiagnosisControl.headerFont.getForCulture(context.options.cultureLcid));
    html.push('<table class="hmi-diagnosis-table" style="width: 100%; border-collapse: collapse; table-layout: fixed;"><colgroup>');
    for (const column of columns) {
      html.push("<col"); const columnWidth = getStaticValue(column.width);
      if (columnWidth !== undefined && Number.isFinite(columnWidth) && columnWidth >= 0) appendAttribute(html, "style", `width: ${toCss(columnWidth)}px;`);
      html.push(">");
  appendGridColumnTextTrimmingMetadata(html, systemDiagnosisControl.columnDefinitions.map(column => [column.sourceType, column.headerTextTrimming, column.contentTextTrimming]));
    }
    html.push("</colgroup>");
    const columnHeaderType = getStaticValue(systemDiagnosisControl.columnHeaderType);
    if (columnHeaderType !== 0 && getStaticValue(systemDiagnosisControl.showColumnHeadings) !== false) {
      html.push("<thead><tr>");
      let columnIndex = 0;
      for (const column of columns) {
        columnIndex++;
        const columnStyle = [...header];
        const horizontal = getStaticValue(column.headerHorizontalAlignment);
        if (horizontal !== undefined) columnStyle.push(`text-align: ${horizontalAlignmentToCss(horizontal)};`);
        const vertical = getStaticValue(column.headerVerticalAlignment);
        if (vertical !== undefined && vertical !== HmiVerticalAlignment.Stretch)
          columnStyle.push(`vertical-align: ${vertical === HmiVerticalAlignment.Top ? "top" : vertical === HmiVerticalAlignment.Bottom ? "bottom" : "middle"};`);
        html.push('<th style="', columnStyle.join(""), 'overflow: hidden; text-overflow: ellipsis;', createGridHeaderTextTrimmingStyle(column.headerTextTrimming), '"');
        appendAttribute(html, "data-header-horizontal-alignment", resolvePropertyPreview(column.headerHorizontalAlignment));
        appendAttribute(html, "data-header-vertical-alignment", resolvePropertyPreview(column.headerVerticalAlignment));

        appendAttribute(html, "data-header-text-trimming", resolvePropertyPreview(column.headerTextTrimming));
        appendAttribute(html, "data-content-text-trimming", resolvePropertyPreview(column.contentTextTrimming));
        appendAttribute(html, "data-column-source-type", column.sourceType); appendAttribute(html, "data-output-format", column.format);
        appendAttribute(html, "data-allow-sort", resolvePropertyPreview(column.allowSort));
        appendAttribute(html, "data-sort-order", resolvePropertyPreview(column.sortOrder));
        appendAttribute(html, "data-sort-direction", resolvePropertyPreview(column.sortDirection));
        const headingText = columnHeaderType === 1 ? String(columnIndex) : column.headerText?.getText(context.options.cultureLcid) ?? column.sourceType ?? HmiSystemDiagnosisColumnType[column.type];
        html.push(">"); appendGridHeaderText(html, headingText, column.headerTextTrimming); html.push("</th>");
      }
      html.push("</tr></thead>");
    }
    const cell = [...grid];
    const gridMode = getStaticValue(systemDiagnosisControl.gridLineVisibility);
    if (gridMode === 0 || gridMode === 1) cell.push("border-top-width: 0;border-bottom-width: 0;");
    if (gridMode === 0 || gridMode === 2) cell.push("border-left-width: 0;border-right-width: 0;");
    const dimension = (css: string, property: HmiProperty<number> | undefined) => {
      const value = getStaticValue(property); if (value !== undefined && Number.isFinite(value) && value >= 0) cell.push(`${css}: ${toCss(value)}px;`);
    };
    if (getStaticValue(systemDiagnosisControl.rowHeight) === 0) cell.push("height: auto;"); else dimension("height", systemDiagnosisControl.rowHeight);
    dimension("padding-left", systemDiagnosisControl.cellPaddingLeft); dimension("padding-top", systemDiagnosisControl.cellPaddingTop);
    dimension("padding-right", systemDiagnosisControl.cellPaddingRight); dimension("padding-bottom", systemDiagnosisControl.cellPaddingBottom);
    const rows = systemDiagnosisControl.configuredRows;
    if (rows !== undefined) {
      html.push("<tbody>");
      for (const row of rows) {
        html.push("<tr>");
        for (const column of columns) {
          const key = column.sourceType;
          const text = key && Object.hasOwn(row, key) ? row[key] : undefined;
          html.push('<td style="', cell.join(""), 'padding:4px;overflow-wrap:anywhere;">', escapeHtml(text || "—"), "</td>");
        }
        html.push("</tr>");
      }
      html.push("</tbody></table>");
    } else {
      html.push('<tbody><tr><td colspan="', String(columns.length), '" style="', cell.join(""), 'text-align: center;">Diagnostic data not loaded</td></tr></tbody></table>');
    }
  }
  html.push("</div>");
  if (getStaticValue(systemDiagnosisControl.showStatusBar) === true)
    bar("status", systemDiagnosisControl.statusBarBackgroundColor, systemDiagnosisControl.statusBarForegroundColor, systemDiagnosisControl.statusBarFont, "Diagnostic status not loaded");
  html.push("</div>");
}

function appendAlarmLineControl(html: string[], alarmLineControl: HmiAlarmLineControl, context: HmiHtmlConvertContext): void {
  const style = ["display: flex; align-items: center; overflow: hidden;"];
  if(alarmLineControl.font) appendFont(style, alarmLineControl.font.getForCulture(context.options.cultureLcid));
  const alignment=getStaticValue(alarmLineControl.horizontalAlignment);if(alignment!==undefined)style.push(`text-align:${horizontalAlignmentToCss(alignment)};`);
  style.push(getStaticValue(alarmLineControl.wordWrap) ? "white-space:normal;" : "white-space:nowrap;");
  html.push("<hmi-alarm-line-control");
  const snapshot = context.options.alarmSnapshot?.(alarmLineControl);
  if (snapshot) appendAttribute(html, "data-hmi-alarms", JSON.stringify(snapshot));
  appendCommonAttributes(
    html,
    alarmLineControl,
    context,
    true,
    style.join(""),
  );
  appendAttribute(html, "data-view-kind", alarmLineControl.viewKind);
  appendAttribute(html, "data-number-of-rows", resolvePropertyPreview(alarmLineControl.numberOfRows));
  appendAttribute(html, "data-word-wrap", resolvePropertyPreview(alarmLineControl.wordWrap));
  appendAttribute(html, "data-queue-new-alarms", resolvePropertyPreview(alarmLineControl.queueNewAlarms));
  appendAttribute(html, "data-show-trigger-value", resolvePropertyPreview(alarmLineControl.showTriggerValue));
  appendAttribute(html, "data-show-trigger-label", resolvePropertyPreview(alarmLineControl.showTriggerLabel));
  appendAttribute(html, "data-show-inactive-alarms", resolvePropertyPreview(alarmLineControl.showInactiveAlarms));
  appendAttribute(html, "data-show-alarm-state", resolvePropertyPreview(alarmLineControl.showAlarmState));
  appendAttribute(html, "data-show-alarm-time", resolvePropertyPreview(alarmLineControl.showAlarmTime));
  appendAttribute(html, "data-time-format", alarmLineControl.alarmTimeFormat);
  appendAttribute(html, "data-filtered-triggers", alarmLineControl.filteredTriggers.length === 0 ? undefined : alarmLineControl.filteredTriggers.join(","));
  appendAttribute(html, "data-alarm-line-columns", JSON.stringify(alarmLineControl.columnDefinitions.filter(column => getStaticValue(column.visible) !== false).map(column => column.type)));
  html.push(">Alarm data not loaded</hmi-alarm-line-control>");
}

function resolveAlarmTitle(alarmControl: HmiAlarmControl, listMode: HmiAlarmListMode, context: HmiHtmlConvertContext): string {
  let title = alarmControl.title?.getDisplayText(context.options.cultureLcid);
  if (title !== undefined)
    return title;
  const modeTitle = listMode === HmiAlarmListMode.Active
    ? alarmControl.activeAlarmsTitle
    : listMode === HmiAlarmListMode.Past
      ? alarmControl.pastAlarmsTitle
      : alarmControl.allAlarmsTitle;
  title = modeTitle?.getDisplayText(context.options.cultureLcid);
  return title?.trim() ? title : `${listMode} alarms`;
}

function resolveAlarmViewLabel(viewKind: HmiAlarmViewKind): string {
  switch (viewKind) {
    case HmiAlarmViewKind.InformationMessageDisplay: return "Information message";
    case HmiAlarmViewKind.AlarmList: return "Alarm";
    case HmiAlarmViewKind.AlarmStatusList: return "Alarm status";
    case HmiAlarmViewKind.AlarmAndEventSummary: return "Alarm and event summary";
    case HmiAlarmViewKind.AlarmStatusExplorer: return "Alarm status explorer";
    case HmiAlarmViewKind.AlarmAndEventLogViewer: return "Alarm and event log";
    default: return "Alarm";
  }
}

function resolvePropertyPreview<T>(property: HmiProperty<T> | undefined): string | undefined {
  if (property === undefined)
    return undefined;
  if (property.kind === HmiPropertyKind.Expression) {
    const expression = (property as HmiExpressionProperty<T>).expression;
    if (expression?.trim())
      return expression;
  }
  return formatAttributeValue(getStaticValue(property));
}

function resolveScaleRange(scale: HmiScaleWidgetBase, context: HmiHtmlConvertContext): [number, number] {
  const begin = resolveScaleNumber(scale, scale.beginValue, context);
  let end = resolveScaleNumber(scale, scale.endValue, context);
  if (begin === end)
    end = begin + 1;
  let [minimum, maximum]: [number, number] = begin < end ? [begin, end] : [end, begin];
  const position = getBarOriginPosition(scale, minimum, maximum, context);
  if (position !== undefined) {
    const origin = resolveBarNumber(scale.originValue, context)!;
    if (position === 0 && origin < maximum) minimum = origin;
    if (position === 100 && origin > minimum) maximum = origin;
  }
  return [minimum, maximum];
}

function getBarOriginPosition(scale: HmiScaleWidgetBase, minimum: number, maximum: number, context: HmiHtmlConvertContext): number | undefined {
  if (!(scale instanceof HmiBar) || resolveStaticValue(scale.useAutoScaling, context, tryConvertFaceplateBooleanValue) !== true ||
    scale.originPositionPercent === undefined || scale.originValue === undefined || !Number.isFinite(minimum) ||
    !Number.isFinite(maximum) || maximum <= minimum || !Number.isFinite(maximum - minimum)) return undefined;
  const position = resolveBarNumber(scale.originPositionPercent, context), origin = resolveBarNumber(scale.originValue, context);
  return position !== undefined && Number.isFinite(position) && position >= 0 && position <= 100 &&
    origin !== undefined && Number.isFinite(origin) && origin >= minimum && origin <= maximum ? position : undefined;
}

function getScaleRatio(scale: HmiScaleWidgetBase, minimum: number, maximum: number, value: number, context: HmiHtmlConvertContext): number {
  const position = getBarOriginPosition(scale, minimum, maximum, context);
  if (position === undefined) {
    let ratio = maximum === minimum ? 0 : (value - minimum) / (maximum - minimum);
    if (!usesNonlinearBarMapping(scale, minimum, maximum, context)) return ratio;
    ratio = Math.min(1, Math.max(0, ratio));
    switch (resolveBarValueMapping(scale as HmiBar, context)) {
      case HmiBarValueMapping.NormalizedLogarithmic: return Math.log10(1 + 100 * ratio) / Math.log10(101);
      case HmiBarValueMapping.InverseNormalizedLogarithmic: return 1 - Math.log10(101 - 100 * ratio) / Math.log10(101);
      case HmiBarValueMapping.Tangent: return mapBarTangent(ratio, getBarTangentPivot(scale as HmiBar, minimum, maximum, context));
      case HmiBarValueMapping.Quadratic: return ratio * ratio;
      case HmiBarValueMapping.Cubic: return ratio * ratio * ratio;
      default: return ratio;
    }
  }
  const origin = resolveBarNumber(scale.originValue, context)!;
  value = Math.min(maximum, Math.max(minimum, value));
  const fraction = position / 100;
  return value < origin
    ? origin > minimum ? fraction * (value - minimum) / (origin - minimum) : 0
    : maximum > origin ? fraction + (1 - fraction) * (value - origin) / (maximum - origin) : fraction;
}

function getScaleTickRatio(scale: HmiScaleWidgetBase, minimum: number, maximum: number, ratio: number, context: HmiHtmlConvertContext): number {
  return getBarOriginPosition(scale, minimum, maximum, context) !== undefined || usesNonlinearBarMapping(scale, minimum, maximum, context)
    ? getScaleRatio(scale, minimum, maximum, minimum + (maximum - minimum) * ratio, context) : ratio;
}

function usesNonlinearBarMapping(scale: HmiScaleWidgetBase, minimum: number, maximum: number, context: HmiHtmlConvertContext): boolean {
  if (!(scale instanceof HmiBar) || !Number.isFinite(minimum) || !Number.isFinite(maximum) ||
      maximum <= minimum || !Number.isFinite(maximum - minimum)) return false;
  const mapping = resolveBarValueMapping(scale, context);
  return mapping === HmiBarValueMapping.NormalizedLogarithmic || mapping === HmiBarValueMapping.InverseNormalizedLogarithmic ||
    mapping === HmiBarValueMapping.Quadratic || mapping === HmiBarValueMapping.Cubic ||
    mapping === HmiBarValueMapping.Tangent && Number.isFinite(getBarTangentPivot(scale, minimum, maximum, context));
}

function resolveBarValueMapping(bar: HmiBar, context: HmiHtmlConvertContext): HmiBarValueMapping | undefined {
  return resolveStaticValue(bar.valueMapping, context, value => tryConvertFaceplateInt32Value(value) as HmiBarValueMapping | undefined);
}

function getBarTangentPivot(bar: HmiBar, minimum: number, maximum: number, context: HmiHtmlConvertContext): number {
  if (bar.tangentPivotUsesAbsoluteOrigin) {
    const begin = resolveBarNumber(bar.beginValue, context) ?? 0;
    const end = resolveBarNumber(bar.endValue, context) ?? 0;
    return (resolveBarNumber(bar.originValue, context) ?? 0) - begin * (100 / (end - begin));
  }
  return bar.tangentPivotPercent !== undefined ? resolveBarNumber(bar.tangentPivotPercent, context) ?? 0
    : bar.originValue !== undefined ? ((resolveBarNumber(bar.originValue, context) ?? 0) - minimum) * 100 / (maximum - minimum) : 50;
}

function mapBarTangent(ratio: number, pivot: number): number {
  const delta = ratio * 100 - pivot;
  // Continuous pivot limit avoids native 0/0 when the pivot is the upper endpoint.
  if (delta === 0) return pivot / 100;
  const span = delta < 0 ? pivot : 100 - pivot, pi = 4 * Math.atan(1), angle = pi * .5 - pi * .5 * .1;
  return (pivot + Math.tan(angle / span * delta + pi) * (span / Math.tan(angle))) / 100;
}

function resolveScaleValue(scale: HmiScaleWidgetBase, minimum: number, maximum: number, context: HmiHtmlConvertContext): number {
  const property = getStaticValue(scale.showFillLevel) === true ? scale.fillLevel : scale.value;
  const value = resolveScaleNumber(scale, property, context);
  return Math.min(Math.max(value, minimum), maximum);
}

function resolveScaleNumber(scale: HmiScaleWidgetBase, property: HmiProperty<number> | undefined, context: HmiHtmlConvertContext): number {
  return (scale instanceof HmiBar ? resolveBarNumber(property, context) : getStaticValue(property)) ?? 0;
}

function resolveBarNumber(property: HmiProperty<number> | undefined, context: HmiHtmlConvertContext): number | undefined {
  return tryGetFiniteNumberSnapshot(property, context) ?? resolveStaticValue(property, context, tryConvertFaceplateDoubleValue);
}

function tryGetFiniteNumberSnapshot(property: HmiProperty<number> | undefined, context: HmiHtmlConvertContext): number | undefined {
  return tryResolveTagSnapshotValue(property, context, value => typeof value === "number" && Number.isFinite(value) ? value : undefined);
}

function resolveBarFlag(property: HmiProperty<boolean> | undefined, context: HmiHtmlConvertContext, fallback = false): boolean {
  return tryResolveTagSnapshotValue(property, context, value => {
    if (typeof value === "boolean") return value;
    if (typeof value === "number" && Number.isInteger(value) && value >= -2147483648 && value <= 2147483647)
      return value !== 0;
    return undefined;
  }) ?? resolveStaticValue(property, context, tryConvertFaceplateBooleanValue) ?? fallback;
}

function createSymbolicStateStyle(field: HmiSymbolicIOField, state: HmiState | undefined, disabledForeground: HmiColor | undefined, context: HmiHtmlConvertContext): string | undefined {
  let style = createStateStyle(state, disabledForeground === undefined) ?? undefined;
  const width = context.effectiveProperties.resolve(field, "BorderWidth", field.borderWidth);
  if (field.drawStrokeInsideFrame !== undefined &&
      !getStaticValue(context.effectiveProperties.resolve(field, "DrawStrokeInsideFrame", field.drawStrokeInsideFrame)) &&
      (getStaticValue(width) ?? 0) > 1 && state?.borderColor !== undefined)
    style = appendCssDeclaration(style, "outline-color: " + colorToCss(state.borderColor) + ";");
  return style;
}

function createSymbolicOptionStyle(field: HmiSymbolicIOField, state: HmiState, selected: boolean, disabledForeground: HmiColor | undefined, context: HmiHtmlConvertContext): string | undefined {
  let style = createStateStyle(state, disabledForeground === undefined) ?? "";
  const foreground = disabledForeground
    ?? (selected ? context.effectiveProperties.tryGetStaticValue<HmiColor>(field, "SelectionForegroundColor", field.selectionForegroundColor).value : undefined)
    ?? context.effectiveProperties.tryGetStaticValue<HmiColor>(field, "ListForegroundColor", field.listForegroundColor).value;
  const background = (selected ? context.effectiveProperties.tryGetStaticValue<HmiColor>(field, "SelectionBackgroundColor", field.selectionBackgroundColor).value : undefined)
    ?? context.effectiveProperties.tryGetStaticValue<HmiColor>(field, "ListBackgroundColor", field.listBackgroundColor).value;
  if (foreground !== undefined) style += `color: ${colorToCss(foreground)};`;
  if (background !== undefined) style += `background-color: ${colorToCss(background)};`;
  return style.length === 0 ? undefined : style;
}

function appendSymbolicPaletteAttributes(html: string[], field: HmiSymbolicIOField, context: HmiHtmlConvertContext): void {
  const selectionForeground = resolveStaticValue(field.selectionForegroundColor, context, tryConvertFaceplateColorValue);
  if (selectionForeground !== undefined) appendAttribute(html, "data-selection-foreground-color", colorToCss(selectionForeground));
  const selectionBackground = resolveStaticValue(field.selectionBackgroundColor, context, tryConvertFaceplateColorValue);
  if (selectionBackground !== undefined) appendAttribute(html, "data-selection-background-color", colorToCss(selectionBackground));
  const listForeground = resolveStaticValue(field.listForegroundColor, context, tryConvertFaceplateColorValue);
  if (listForeground !== undefined) appendAttribute(html, "data-list-foreground-color", colorToCss(listForeground));
  const listBackground = resolveStaticValue(field.listBackgroundColor, context, tryConvertFaceplateColorValue);
  if (listBackground !== undefined) appendAttribute(html, "data-list-background-color", colorToCss(listBackground));
}

function createSymbolicListDividerStyle(field: HmiSymbolicIOField, context: HmiHtmlConvertContext): string | undefined {
  const parseInteger = (value: unknown, max: number) => {
    const number = typeof value === "boolean" ? undefined : tryConvertFaceplateDoubleValue(value);
    return number !== undefined && Number.isInteger(number) && number >= 0 && number <= max ? number : undefined;
  };
  const style = tryResolveTagSnapshotValue(field.listDividerStyle, context, value => parseInteger(value, 6)) as HmiListDividerStyle | undefined
    ?? getStaticValue(field.listDividerStyle);
  const width = tryResolveTagSnapshotValue(field.listDividerWidth, context, value => parseInteger(value, 2147483647))
    ?? resolveStaticValue(field.listDividerWidth, context, tryConvertFaceplateDoubleValue) ?? 0;
  const patterns = {
    [HmiListDividerStyle.Dash]: [18, 6],
    [HmiListDividerStyle.Dot]: [3, 3],
    [HmiListDividerStyle.DashDot]: [9, 6, 3, 6],
    [HmiListDividerStyle.DashDotDot]: [9, 3, 3, 3, 3, 3],
  } as Partial<Record<HmiListDividerStyle, number[]>>;
  const pattern = style === undefined ? undefined : patterns[style];
  const color = tryResolveTagSnapshotValue(field.listDividerColor, context, tryConvertFaceplateColorValue)
    ?? context.effectiveProperties.tryGetStaticValue<HmiColor>(field, "ListDividerColor", field.listDividerColor).value;
  if (width <= 0 || (!pattern && style !== HmiListDividerStyle.Solid && style !== HmiListDividerStyle.Hairline) || !color) return undefined;
  const foreground = colorToCss(color);
  if (!pattern) return `--hmi-list-divider: ${toCss(style === HmiListDividerStyle.Hairline ? 1 : width)}px solid ${foreground};`;

  const backgroundColor = tryResolveTagSnapshotValue(field.listDividerBackgroundColor, context, tryConvertFaceplateColorValue)
    ?? context.effectiveProperties.tryGetStaticValue<HmiColor>(field, "ListDividerBackgroundColor", field.listDividerBackgroundColor).value;
  const background = backgroundColor ? colorToCss(backgroundColor) : "transparent";
  let start = 0;
  const stops = pattern.map((length, index) => {
    const end = start + length;
    const stop = `${index % 2 === 0 ? foreground : background} ${toCss(start)}px ${toCss(end)}px`;
    start = end;
    return stop;
  });
  return `--hmi-list-divider: 1px solid ${foreground};--hmi-list-divider-image: repeating-linear-gradient(90deg, ${stops.join(", ")}) 1 0 0;`;
}

async function appendSymbolicInput(
  html: string[],
  symbolicIoField: HmiSymbolicIOField,
  project: IHmiProject | undefined,
  screenStack: ReadonlySet<HmiScreenBase>,
  context: HmiHtmlConvertContext,
  signal?: AbortSignal,
): Promise<void> {
  const useDisabledForeground = resolveStaticValue(symbolicIoField.enabled, context, tryConvertFaceplateBooleanValue) === false
    && resolveStaticValue(symbolicIoField.useDisabledForegroundColor, context, tryConvertFaceplateBooleanValue) === true;
  const disabledForeground = useDisabledForeground
    ? resolveStaticValue(context.effectiveProperties.resolve(symbolicIoField, "DisabledForegroundColor", symbolicIoField.disabledForegroundColor),
      context, tryConvertFaceplateColorValue)
    : undefined;
  const textList = await resolveSymbolicTextList(symbolicIoField, project, screenStack, context, signal);
  const graphicListReference = resolveTagSnapshotValue(symbolicIoField.graphicListReference, context,
    value => typeof value === "string" ? value : undefined);
  const graphicList = symbolicIoField.states.length === 0 && textList === undefined && project !== undefined
    ? await resolveProjectList(graphicListReference,
      project, HmiProjectItemKind.GraphicList, project.getGraphicList.bind(project), signal)
    : undefined;
  const rows = textList !== undefined ? createTextListStates(textList)
    : graphicList !== undefined ? createGraphicListStates(graphicList) : symbolicIoField.states;
  const rangeType = textList?.rangeType ?? graphicList?.rangeType;
  const triggerMode = rangeType === HmiListRangeType.Binary ? HmiStateTriggerMode.SingleSetBit
    : rangeType === HmiListRangeType.Bit ? HmiStateTriggerMode.LeastSignificantBit
      : rangeType === HmiListRangeType.Decimal ? HmiStateTriggerMode.Value
        : getStaticValue(symbolicIoField.stateTriggerMode);
  const binaryList = triggerMode === HmiStateTriggerMode.SingleSetBit;
  const selectedValue = getSymbolicStateValue(symbolicIoField, triggerMode, context);
  let selectedState = selectedValue === undefined ? undefined : rows.find(candidate => binaryList
    ? candidate.value === selectedValue
    : matchesStateValue(candidate, selectedValue));
  if (!binaryList || textList !== undefined || graphicList !== undefined) {
    selectedState ??= rows.find(candidate => candidate.isDefault);
  }
  if (selectedState === undefined && symbolicIoField.usePrecedingInlineState && selectedValue !== undefined &&
      (triggerMode === undefined || triggerMode === HmiStateTriggerMode.Value) &&
      textList === undefined && graphicList === undefined && !graphicListReference) {
    selectedState = findPrecedingInlineState(rows, selectedValue);
  }
  const showMissingPicture = symbolicIoField.showMissingPicturePlaceholder === true && textList === undefined &&
    graphicList === undefined && symbolicIoField.graphicListReference?.kind !== HmiPropertyKind.Tag &&
    !graphicListReference?.trim() && (selectedState !== undefined || rows.length === 0);
  const unmatchedCaption = selectedState === undefined && graphicList === undefined
    ? binaryList ? "***" : selectedValue === undefined ? undefined : symbolicIoField.unmatchedValueText
    : undefined;
  if (unmatchedCaption === undefined && graphicList === undefined) {
    selectedState ??= rows[0];
  }
  const imageBlink = (graphicList === undefined
    ? resolveTagSnapshotValue(symbolicIoField.pictureFlashEnabled, context, tryConvertFaceplateBooleanValue)
    : undefined) ?? selectedState?.imageBlink;
  if (selectedState !== undefined &&
      (selectedState.image !== undefined || imageBlink && selectedState.alternateImage !== undefined)) {
    const imageUri = selectedState.image === undefined
      ? undefined
      : await resolveImageUri(selectedState.image, project, signal, context.options.cultureLcid);
    const alternateImageUri = selectedState.alternateImage === undefined
      ? undefined
      : await resolveImageUri(selectedState.alternateImage, project, signal, context.options.cultureLcid);
    const blinkAlternateImage = imageBlink && Boolean(alternateImageUri?.trim());
    const blinkAlternatePlaceholder = showMissingPicture && imageBlink &&
      selectedState.alternateImage === undefined && Boolean(imageUri?.trim());
    const blinkRate = (graphicList === undefined
      ? resolveStaticValue(symbolicIoField.pictureFlashRate, context, value => Object.values(HmiBlinkRate).find(rate => rate === value))
      : undefined) ?? selectedState.imageBlinkRate;
    const blinkDuration = getBlinkDuration(blinkRate);
    const baseFlashStyle = `animation: hmi-symbolic-base-flash ${blinkDuration}s steps(1, end) infinite;`;
    const alternateFlashStyle = `animation: hmi-symbolic-alternate-flash ${blinkDuration}s steps(1, end) infinite;`;
    const centeredPlaceholderStyle = "position: absolute; inset: 0; margin: auto;";
    const imageLayoutStyle = selectedState.imageScaled === false
      ? "width: auto; height: auto; max-width: 100%; max-height: 100%; display: block;"
      : "width: 100%; height: 100%; object-fit: contain; display: block;";
    const imageStyle = blinkAlternateImage || blinkAlternatePlaceholder
      ? appendCssDeclaration(imageLayoutStyle, baseFlashStyle)
      : imageLayoutStyle;
    let stateStyle = createSymbolicStateStyle(symbolicIoField, selectedState, disabledForeground, context);
    if (selectedState.imageColorKey === undefined && selectedState.imageBackgroundTransparent !== true &&
        selectedState.imageBackgroundColor !== undefined)
      stateStyle = appendCssDeclaration(stateStyle, `background-color: ${colorToCss(selectedState.imageBackgroundColor)};`);
    stateStyle = appendCssDeclaration(stateStyle, "overflow: hidden;");

    html.push("<div");
    appendCommonAttributes(html, symbolicIoField, context, true, stateStyle);
    appendSymbolicPaletteAttributes(html, symbolicIoField, context);
    appendAttribute(html, "class", "hmi-symbolic-image-state");
    appendAttribute(html, "role", "status");
    appendAttribute(html, "data-state-value", selectedState.value === undefined ? undefined : toCss(selectedState.value));
    appendAttribute(html, "data-image-name", selectedState.imageName ?? selectedState.image?.imageName);
    appendAttribute(html, "data-image-blink", imageBlink ? "true" : "false");
    appendAttribute(html, "data-alternate-image-name", selectedState.alternateImageName ?? selectedState.alternateImage?.imageName);
    appendAttribute(html, "data-image-blink-rate", blinkRate);
    html.push(">");
    if (imageUri?.trim()) {
      html.push("<img");
      appendAttribute(html, "alt", selectedState.name ?? selectedState.imageName ?? selectedState.image?.imageName ?? symbolicIoField.name);
      appendAttribute(html, "class", "hmi-symbolic-image-base");
      const key = selectedState.imageColorKey !== undefined
        ? resolvePictureColorKey(selectedState.imageColorKey, context)
        : selectedState.imageBackgroundTransparent === true ? selectedState.imageBackgroundColor : undefined;
      appendImageSource(html, imageUri, key);
      appendAttribute(html, "style", imageStyle);
      html.push(">");
    } else if (showMissingPicture && blinkAlternateImage && selectedState.image === undefined) {
      appendSymbolicMissingPicture(html, appendCssDeclaration(centeredPlaceholderStyle, baseFlashStyle));
    }
    if (blinkAlternateImage) {
      let alternateStyle = appendCssDeclaration(imageLayoutStyle, "position: absolute; inset: 0;");
      alternateStyle = appendCssDeclaration(alternateStyle, alternateFlashStyle);
      html.push("<img");
      appendAttribute(html, "alt", selectedState.name ?? selectedState.alternateImageName ?? selectedState.alternateImage?.imageName ?? symbolicIoField.name);
      appendAttribute(html, "class", "hmi-symbolic-image-alternate");
      const key = selectedState.alternateImageColorKey !== undefined
        ? resolvePictureColorKey(selectedState.alternateImageColorKey, context)
        : selectedState.alternateImageBackgroundTransparent === true ? selectedState.alternateImageBackgroundColor : undefined;
      appendImageSource(html, alternateImageUri, key);
      appendAttribute(html, "style", alternateStyle);
      html.push(">");
    } else if (blinkAlternatePlaceholder) {
      appendSymbolicMissingPicture(html, appendCssDeclaration(centeredPlaceholderStyle, alternateFlashStyle));
    }
    if (selectedState.text !== undefined) {
      html.push("<span>");
      appendMultilingualText(html, selectedState.text, context);
      html.push("</span>");
    }
    html.push("</div>");
    return;
  }

  const textStateStyle = (createSymbolicStateStyle(symbolicIoField, selectedState, disabledForeground, context) ?? "") + (createFontWritingModeStyle(symbolicIoField.font) ?? "");
  const readOnly = isFieldReadOnly(symbolicIoField, resolveFieldMode(symbolicIoField, context), context);
  if (readOnly && getStaticValue(symbolicIoField.showDropDownButton) === false) {
    html.push("<div");
    appendCommonAttributes(html, symbolicIoField, context, true, textStateStyle + "display: flex; align-items: " +
      verticalAlignmentToCss(getStaticValue(symbolicIoField.verticalAlignment) ?? HmiVerticalAlignment.Center) + "; justify-content: " +
      horizontalAlignmentToFlexCss(getStaticValue(symbolicIoField.horizontalAlignment) ?? HmiHorizontalAlignment.Center) + "; white-space: pre-wrap; overflow: hidden;");
    appendSymbolicPaletteAttributes(html, symbolicIoField, context);
    appendAttribute(html, "role", "status");
    appendAttribute(html, "data-state-value", selectedState?.value !== undefined ? toCss(selectedState.value) : undefined);
    html.push(">");
    if (unmatchedCaption !== undefined) html.push(escapeHtml(unmatchedCaption));
    else if (showMissingPicture) appendSymbolicMissingPicture(html);
    else appendMultilingualText(html, selectedState?.text, context);
    html.push("</div>");
    return;
  }
  if (readOnly) {
    html.push("<input");
    appendCommonAttributes(html, symbolicIoField, context, true, textStateStyle);
    appendSymbolicPaletteAttributes(html, symbolicIoField, context);
    appendAttribute(html, "type", "text");
    appendAttribute(html, "readonly", "readonly");
    appendAttribute(html, "value", unmatchedCaption ?? selectedState?.text?.getDisplayText(context.options.cultureLcid) ?? "");
    appendAttribute(html, "data-state-value", selectedState?.value !== undefined ? toCss(selectedState.value) : undefined);
    if (getStaticValue(symbolicIoField.enabled) === false) appendAttribute(html, "disabled", "disabled");
    html.push(">");
    return;
  }
  html.push("<select");
  const dividerStyle = createSymbolicListDividerStyle(symbolicIoField, context);
  appendCommonAttributes(html, symbolicIoField, context, true, textStateStyle + (dividerStyle ?? ""));
  if (dividerStyle) html.push(" data-hmi-list-divider");
  appendSymbolicPaletteAttributes(html, symbolicIoField, context);
  const showDropDownList = context.effectiveProperties.resolve(symbolicIoField, "ShowDropDownList", symbolicIoField.showDropDownList);
  if (getStaticValue(showDropDownList) === false) {
    const visibleRows = resolveTagSnapshotValue(symbolicIoField.visibleRowCount, context, snapshot => {
      if (typeof snapshot === "boolean") return undefined;
      const count = tryConvertFaceplateDoubleValue(snapshot);
      return count !== undefined && Number.isInteger(count) && count >= 1 && count <= 2147483647 ? count : undefined;
    }) ?? 0;
    appendAttribute(html, "size", toCss(Math.max(2, visibleRows > 0 ? visibleRows : rows.length)));
  }
  if (getStaticValue(symbolicIoField.enabled) === false) appendAttribute(html, "disabled", "disabled");
  html.push(">");
  if (unmatchedCaption !== undefined) {
    html.push('<option value="" disabled="disabled" selected="selected">', escapeHtml(unmatchedCaption), "</option>");
  }
  for (const state of getSortedTextListStates(rows, resolveTextListSort(symbolicIoField.textListSort, context), context)) {
    let optionValue = state.value;
    if (binaryList) {
      if (optionValue === undefined || !Number.isInteger(optionValue) || optionValue < 0 || optionValue > 31) continue;
      optionValue = 1 << optionValue;
    }
    html.push("<option");
    if (optionValue !== undefined)
      appendAttribute(html, "value", toCss(optionValue));
    appendAttribute(html, "style", createSymbolicOptionStyle(symbolicIoField, state, state === selectedState, disabledForeground, context));
    if (state === selectedState)
      appendAttribute(html, "selected", "selected");
    html.push(">");
    appendMultilingualText(html, state.text, context);
    html.push("</option>");
  }
  html.push("</select>");
}

function resolveTextListSort(sort: HmiProperty<HmiTextListSort> | undefined, context: HmiHtmlConvertContext): HmiTextListSort | undefined {
  return resolveTagSnapshotValue(sort, context, snapshot => {
    const mode = tryConvertFaceplateDoubleValue(snapshot);
    return mode === 0 || mode === 1 || mode === 2 ? mode as HmiTextListSort : undefined;
  });
}

function getSortedTextListStates(rows: readonly HmiState[], sort: HmiTextListSort | undefined, context: HmiHtmlConvertContext): readonly HmiState[] {
  if (sort === HmiTextListSort.Value) {
    return [...rows].sort((a, b) => (a.value ?? Infinity) - (b.value ?? Infinity));
  }
  if (sort === HmiTextListSort.Text) {
    const culture = context.options.cultureLcid;
    const collator = new Intl.Collator(tryWindowsCultureName(culture) ?? "en");
    return [...rows].sort((a, b) => collator.compare(
      a.text?.getDisplayText(culture) ?? "", b.text?.getDisplayText(culture) ?? ""));
  }
  return rows;
}

async function resolveSymbolicTextList(
  field: HmiSymbolicIOField, project: IHmiProject | undefined, screenStack: ReadonlySet<HmiScreenBase>, context: HmiHtmlConvertContext, signal?: AbortSignal,
): Promise<HmiTextList | undefined> {
  const convertReference = (value: unknown) => typeof value === "string" ? value : undefined;
  const savedReference = resolveStaticValue(field.resourceList, context, convertReference);
  const reference = tryResolveTagSnapshotValue(field.resourceList, context, convertReference);
  if (project !== undefined && reference?.trim() && reference !== savedReference) {
    const previewList = await resolveProjectTextList(reference, project, screenStack, signal);
    if (previewList !== undefined) return previewList;
  }
  if (field.states.length !== 0) return undefined;
  if (field.textList !== undefined) return field.textList;
  return project === undefined ? undefined : resolveProjectTextList(savedReference, project, screenStack, signal);
}

function resolveProjectTextList(reference: string | undefined, project: IHmiProject, screenStack: ReadonlySet<HmiScreenBase>,
  signal?: AbortSignal): Promise<HmiTextList | undefined> {
  if (!reference?.trim()) return Promise.resolve(undefined);
  const containingScreen = project.getReferencedTextList ? Array.from(screenStack).pop() : undefined;
  return containingScreen && project.getReferencedTextList
    ? project.getReferencedTextList(containingScreen, reference, signal)
    : resolveProjectList(reference, project, HmiProjectItemKind.TextList, project.getTextList.bind(project), signal);
}

async function resolveProjectList<T>(reference: string | undefined, project: IHmiProject, kind: HmiProjectItemKind,
  load: (id: string, signal?: AbortSignal) => Promise<T | undefined>, signal?: AbortSignal): Promise<T | undefined> {
  if (!reference?.trim()) return undefined;

  const exact = await load(reference, signal);
  if (exact !== undefined) return exact;

  const items = await project.getItems(signal);
  const aliases = [...new Set(items.filter(item => item.kind === kind &&
    ordinalIgnoreCaseKey(item.name) === ordinalIgnoreCaseKey(reference)).map(item => item.id))];
  return aliases.length === 1 && aliases[0] !== reference ? load(aliases[0]!, signal) : undefined;
}

function createTextListStates(list: HmiTextList): HmiState[] {
  const isDecimal = list.rangeType === HmiListRangeType.Decimal;
  const defaultEntry = list.defaultEntryReference;
  return list.entries.map(entry => Object.assign(new HmiState(), {
    name: entry.name,
    text: entry.text,
    value: isDecimal && entry.entryType === HmiTextListEntryType.To ? entry.to : entry.from,
    maximumValue: isDecimal && entry.entryType === HmiTextListEntryType.Range ? entry.to : undefined,
    valueComparison: isDecimal && entry.entryType === HmiTextListEntryType.To ? HmiStateValueComparison.LessThanOrEqual
      : isDecimal && entry.entryType === HmiTextListEntryType.From ? HmiStateValueComparison.GreaterThanOrEqual : undefined,
    isDefault: entry.default || (defaultEntry?.sourceId !== undefined ? entry.sourceId === defaultEntry.sourceId
      : defaultEntry?.name !== undefined && entry.name === defaultEntry.name),
  }));
}

function createGraphicListStates(list: HmiGraphicList): HmiState[] {
  return list.entries.map(entry => Object.assign(new HmiState(), {
    name: entry.name,
    value: entry.from,
    maximumValue: list.rangeType === HmiListRangeType.Decimal && entry.to >= entry.from ? entry.to : undefined,
    isDefault: entry.default,
    image: entry.image ?? createGraphicListImageReference(entry.imageName),
    alternateImage: entry.alternateImage ?? createGraphicListImageReference(entry.alternateImageName),
    imageBlink: entry.imageBlink ?? false,
    imageBlinkRate: entry.imageBlinkRate,
    imageScaled: true,
  }));
}

function createGraphicListImageReference(name: string | undefined): HmiImageSource | undefined {
  return name?.trim() ? { imageId: name, imageName: name, kind: HmiImageSourceKind.Uri } : undefined;
}

function resolvePictureColorKey(key: HmiPictureColorKey, context: HmiHtmlConvertContext): HmiColor | undefined {
  return key.color !== undefined && resolveTagSnapshotValue(key.enabled, context, tryConvertFaceplateBooleanValue)
    ? resolveTagSnapshotValue(key.color, context, tryConvertFaceplateColorValue)
    : undefined;
}

function appendSymbolicMissingPicture(html: string[], phaseStyle?: string): void {
  html.push('<svg class="hmi-symbolic-missing-picture" role="img" aria-label="No picture configured" ' +
    'viewBox="0 0 24 24" width="24" height="24"');
  const fitStyle = "max-width: 100%; max-height: 100%;";
  appendAttribute(html, "style", phaseStyle === undefined ? fitStyle : appendCssDeclaration(fitStyle, phaseStyle));
  html.push(' fill="none" stroke="currentColor" stroke-width="1.5">' +
    '<rect x="2.5" y="4.5" width="19" height="15" rx="1"/>' +
    '<circle cx="8" cy="9" r="1.5"/><path d="M3 17l5-4 3 2 4-5 6 6"/></svg>');
}

function getSymbolicStateValue(field: HmiSymbolicIOField, triggerMode: HmiStateTriggerMode | undefined, context: HmiHtmlConvertContext): number | undefined {
  const value = resolveTagSnapshotValue(field.value, context, tryConvertFaceplateDoubleValue);
  if (value === undefined || (triggerMode !== HmiStateTriggerMode.LeastSignificantBit && triggerMode !== HmiStateTriggerMode.SingleSetBit)) {
    return value;
  }

  const mask = toSelectionMask(value);
  if (mask === undefined) {
    return undefined;
  }

  if (triggerMode === HmiStateTriggerMode.SingleSetBit) {
    return mask !== 0 && (mask & (mask - 1)) === 0 ? 31 - Math.clz32(mask) : undefined;
  }

  const bit = resolveTagSnapshotValue(field.stateBitNumber, context, tryConvertFaceplateInt32Value) ?? 0;
  return Number.isInteger(bit) && bit >= 0 && bit <= 31 ? (mask >>> bit) & 1 : undefined;
}

function toSelectionMask(value: number | undefined): number | undefined {
  return value !== undefined && Number.isInteger(value) && value >= -0x80000000 && value <= 0xffffffff
    ? value >>> 0 : undefined;
}

function resolveSelectionMaskSnapshot(property: HmiProperty<number> | undefined, context: HmiHtmlConvertContext): number | undefined {
  return tryResolveTagSnapshotValue(property, context, value => toSelectionMask(tryConvertFaceplateDoubleValue(value)));
}

function resolveTagSnapshotValue<T>(
  property: HmiProperty<T> | undefined, context: HmiHtmlConvertContext, convert: (value: unknown) => T | undefined,
): T | undefined {
  return tryResolveTagSnapshotValue(property, context, convert) ?? resolveStaticValue(property, context, convert);
}

function tryResolveTagSnapshotValue<T>(
  property: HmiProperty<T> | undefined, context: HmiHtmlConvertContext, convert: (value: unknown) => T | undefined,
): T | undefined {
  const tagName = getDirectTagName(property);
  return tagName === undefined ? undefined : convert(context.options.tagValues?.get(context.scopeTagName(tagName)));
}

function getDirectTagName<T>(property: HmiProperty<T> | undefined): string | undefined {
  if (property?.kind !== HmiPropertyKind.Tag) return undefined;
  const tag = property as HmiTagProperty<T>;
  const settings = tag.bindingSettings;
  return settings?.useIndirectAddressing !== true && settings?.resourceList == null && settings?.valueConverter == null
    ? settings?.tagName ?? tag.tagName : undefined;
}

function findPrecedingInlineState(rows: readonly HmiState[], value: number): HmiState | undefined {
  let lowest: HmiState | undefined;
  let preceding: HmiState | undefined;
  let lowestKey = Infinity;
  let precedingKey = -Infinity;
  for (const row of rows) {
    const key = row.value;
    if (key === undefined || !Number.isFinite(key)) continue;
    if (key < lowestKey) {
      lowest = row;
      lowestKey = key;
    }
    if (key < value && key > precedingKey) {
      preceding = row;
      precedingKey = key;
    }
  }
  return preceding ?? lowest;
}

function matchesStateValue(state: HmiState, value: number): boolean {
  const boundary = state.value;
  if (boundary === undefined) return false;
  switch (state.valueComparison) {
    case HmiStateValueComparison.LessThan: return value < boundary;
    case HmiStateValueComparison.LessThanOrEqual: return value <= boundary;
    case HmiStateValueComparison.GreaterThan: return value > boundary;
    case HmiStateValueComparison.GreaterThanOrEqual: return value >= boundary;
    default: return value >= boundary && value <= (state.maximumValue ?? boundary);
  }
}

function createFontWritingModeStyle(font: HmiFont | undefined): string | undefined {
  const sourceAngle = getStaticValue(font?.orientationAngle) ?? 0;
  const angle = ((sourceAngle % 360) + 360) % 360;
  return angle === 90 ? "writing-mode: sideways-lr;" : angle === 270 ? "writing-mode: sideways-rl;" : undefined;
}

function getBlinkDuration(rate: HmiBlinkRate | undefined): string {
  switch (rate) {
    case HmiBlinkRate.Slow:
      return "2";
    case HmiBlinkRate.Fast:
      return "0.5";
    default:
      return "1";
  }
}

async function appendToggleSwitch(
  html: string[],
  toggleSwitch: HmiToggleSwitch,
  project: IHmiProject | undefined,
  context: HmiHtmlConvertContext,
  signal?: AbortSignal,
): Promise<void> {
  const stateValue = getStaticValue(toggleSwitch.state);
  const offState = toggleSwitch.states[0];
  const onState = toggleSwitch.states[1] ?? offState;
  const alternateProperty = context.effectiveProperties.resolve<boolean>(toggleSwitch, "IsAlternateState", toggleSwitch.isAlternateState);
  const alternateState = resolveStaticValue(alternateProperty, context, tryConvertFaceplateBooleanValue);
  const selectedState = alternateState !== undefined ? (alternateState ? onState : offState)
    : toggleSwitch.states.find(candidate => candidate.value === stateValue) ?? offState;
  const text = resolveStaticValue(toggleSwitch.text, context, tryConvertFaceplateTextValue) ?? offState?.text;
  const alternateText = resolveStaticValue(toggleSwitch.alternateText, context, tryConvertFaceplateTextValue) ?? onState?.text;
  const image = getStaticValue(toggleSwitch.image) ?? offState?.image;
  const alternateImage = getStaticValue(toggleSwitch.alternateImage) ?? onState?.image;

  let toggleStyle = createStateStyle(selectedState) ?? "";
  for (const [name, variable, property] of [
    ["HeaderForegroundColor", "--hmi-toggle-header-foreground", toggleSwitch.headerForegroundColor],
    ["OffBackgroundColor", "--hmi-toggle-off-background", toggleSwitch.offBackgroundColor],
    ["OnBackgroundColor", "--hmi-toggle-on-background", toggleSwitch.onBackgroundColor],
  ] as const) {
    const color = context.effectiveProperties.tryGetStaticValue<HmiColor>(toggleSwitch, name, property).value;
    if (color !== undefined) toggleStyle += `${variable}:${colorToCss(color)};`;
  }
  html.push("<hmi-toggle-switch");
  appendCommonAttributes(html, toggleSwitch, context, true, toggleStyle);
  for (const [name, property] of [
    ["data-header-foreground-color", toggleSwitch.headerForegroundColor],
    ["data-off-background-color", toggleSwitch.offBackgroundColor],
    ["data-on-background-color", toggleSwitch.onBackgroundColor],
  ] as const) {
    const color = resolveStaticValue(property, context, tryConvertFaceplateColorValue);
    if (color !== undefined) appendAttribute(html, name, colorToCss(color));
  }
  // The web component's legacy numeric order differs from HmiSwitchType.
  const mode = getStaticValue(context.effectiveProperties.resolve<HmiSwitchType>(toggleSwitch, "Mode", toggleSwitch.mode));
  // Effective properties may already contain the serialized enum name.
  if (mode !== undefined && Object.hasOwn(HmiSwitchType, mode)) {
    const mapped = HmiSwitchType[mode];
    appendAttribute(html, "mode", typeof mapped === "number" ? String(mode) : mapped);
  }
  appendAttribute(html, "text", text?.getDisplayText(context.options.cultureLcid));
  appendAttribute(html, "alternate-text", alternateText?.getDisplayText(context.options.cultureLcid));
  appendAttribute(html, "image", await resolveImageUri(image, project, signal, context.options.cultureLcid));
  appendAttribute(html, "alternate-image", await resolveImageUri(alternateImage, project, signal, context.options.cultureLcid));
  appendBooleanAttribute(html, "checked", alternateState ?? (onState !== undefined && onState !== offState && selectedState === onState));
  appendAttribute(html, "data-is-alternate-state", alternateState === undefined ? undefined : alternateState ? "true" : "false");
  appendStaticAttribute(html, "header", toggleSwitch.header);
  appendTextAttribute(html, "header-text", toggleSwitch.headerText, context);
  html.push("></hmi-toggle-switch>");
}

async function appendSelectionGroup(
  html: string[],
  elementName: string,
  selectionGroup: HmiSelectionGroupBase,
  project: IHmiProject | undefined,
  screenStack: ReadonlySet<HmiScreenBase>,
  context: HmiHtmlConvertContext,
  signal?: AbortSignal,
): Promise<void> {
  const textRows = await resolveSelectionGroupTextRows(selectionGroup, project, screenStack, context, signal);
  html.push(`<${elementName}`);
  appendCommonAttributes(html, selectionGroup, context);
  const background = context.effectiveProperties.resolve(selectionGroup, "BackgroundColor", selectionGroup.backgroundColor);
  const surfaceBackground = resolveStaticValue(background, context, tryConvertFaceplateColorValue);
  if (getFillPattern(selectionGroup, context) === HmiFillPattern.Transparent)
    appendAttribute(html, "surface-background-color", "transparent");
  else if (surfaceBackground !== undefined)
    appendAttribute(html, "surface-background-color", colorToCss(surfaceBackground));
  appendAttribute(html, "frame-border-style", getBorderStyleCss(selectionGroup, context));
  const frameBorder = context.effectiveProperties.resolve(selectionGroup, "BorderColor", selectionGroup.borderColor);
  for (const [name, property] of [
    ["foreground", context.effectiveProperties.resolve(selectionGroup, "ForegroundColor", selectionGroup.foregroundColor)],
    ["background", background],
  ] as const) {
    const blink = resolveColorFlash(property, context);
    if (blink) appendAttribute(html, `${name}-flash-duration`, blink.duration);
  }
  const borderBlink = resolveColorFlash(frameBorder, context);
  if (borderBlink) appendAttribute(html, "frame-border-flash-duration", borderBlink.duration);
  appendStaticAttribute(html, "flat-indicators", selectionGroup.flatIndicators);
  appendStaticAttribute(html, "selected-index", selectionGroup.selectedIndex);
  if ((selectionGroup instanceof HmiCheckBoxGroup || selectionGroup instanceof HmiRadioButtonGroup) && selectionGroup.indicatorOnRight !== undefined)
    appendAttribute(html, "indicator-on-right", resolveTagSnapshotValue(selectionGroup.indicatorOnRight, context, tryConvertFaceplateBooleanValue) ? "true" : "false");
  if (selectionGroup instanceof HmiCheckBoxGroup || selectionGroup instanceof HmiRadioButtonGroup) {
    let mask = resolveSelectionMaskSnapshot(selectionGroup.selectedFields, context) ?? getStaticValue(selectionGroup.selectedFields);
    if (textRows.length !== 0 && mask !== undefined) {
      // The component indexes displayed rows, while a linked list assigns explicit bit numbers.
      let visibleMask = 0;
      if (!(selectionGroup instanceof HmiRadioButtonGroup) || (mask & (mask - 1)) === 0) {
        for (const [index, row] of textRows.entries()) {
          if ((mask & (1 << row.from)) !== 0) visibleMask |= 1 << index;
        }
      }
      mask = visibleMask >>> 0;
    }
    appendAttribute(html, "selected-fields", mask?.toString());
  }
  if ((selectionGroup instanceof HmiCheckBoxGroup || selectionGroup instanceof HmiRadioButtonGroup) && selectionGroup.drawStrokeInsideFrame !== undefined)
    appendAttribute(html, "draw-stroke-inside-frame", getStaticValue(selectionGroup.drawStrokeInsideFrame) ? "true" : "false");
  appendStaticAttribute(html, "selection-item-height", selectionGroup.selectionItemHeight);
  appendStaticAttribute(html, "selection-background-color", selectionGroup.selectionBackgroundColor);
  appendStaticAttribute(html, "selection-foreground-color", selectionGroup.selectionForegroundColor);
  appendStaticAttribute(html, "selection-border-color", selectionGroup.selectionBorderColor);
  appendStaticAttribute(html, "selection-border-width", selectionGroup.selectionBorderWidth);
  html.push(">");
  if (textRows.length !== 0) {
    for (const row of textRows) appendSelectionGroupCaption(html, row.text, context);
  } else if (selectionGroup.items.length === 0) {
    for (const state of getInlineSelectionRows(selectionGroup, context, 64)) appendSelectionGroupCaption(html, state.text, context);
  } else {
    for (const item of selectionGroup.items) {
      await appendSelectionGroupItem(html, item, project, context, signal);
    }
  }
  html.push(`</${elementName}>`);
}

function appendSelectionGroupCaption(html: string[], text: HmiMultilingualText | undefined, context: HmiHtmlConvertContext): void {
  html.push('<span slot="item"');
  appendAttribute(html, "text", text?.getDisplayText(context.options.cultureLcid), true);
  html.push("></span>");
}

async function resolveSelectionGroupTextRows(selectionGroup: HmiSelectionGroupBase,
  project: IHmiProject | undefined, screenStack: ReadonlySet<HmiScreenBase>, context: HmiHtmlConvertContext, signal?: AbortSignal): Promise<HmiTextListEntry[]> {
  const list = await resolveSelectionTextList(selectionGroup, project, screenStack, context, signal);
  const limit = list?.rangeType === HmiListRangeType.Binary ? 32 : list?.rangeType === HmiListRangeType.Bit ? 2 : 0;
  if (list === undefined || limit === 0) return [];

  const byBit = new Map<number, HmiTextListEntry>();
  for (const entry of list.entries) {
    if (Number.isInteger(entry.from) && entry.from >= 0 && entry.from < limit && !entry.default &&
      (entry.entryType === undefined || entry.entryType === HmiTextListEntryType.SingleValue) && !byBit.has(entry.from))
      byBit.set(entry.from, entry);
  }
  return [...byBit.values()].sort((left, right) => left.from - right.from);
}

async function resolveSelectionTextList(selectionGroup: HmiSelectionGroupBase,
  project: IHmiProject | undefined, screenStack: ReadonlySet<HmiScreenBase>, context: HmiHtmlConvertContext, signal?: AbortSignal): Promise<HmiTextList | undefined> {
  if (project === undefined || selectionGroup.textListReference === undefined) return undefined;
  const reference = resolveTagSnapshotValue(selectionGroup.textListReference, context, value => typeof value === "string" ? value : undefined);
  return resolveProjectTextList(reference, project, screenStack, signal);
}

async function appendSelectionList(
  html: string[],
  selectionGroup: HmiSelectionGroupBase,
  project: IHmiProject | undefined,
  screenStack: ReadonlySet<HmiScreenBase>,
  context: HmiHtmlConvertContext,
  signal?: AbortSignal,
): Promise<void> {
  const list = await resolveSelectionTextList(selectionGroup, project, screenStack, context, signal);
  const binaryList = list?.rangeType === HmiListRangeType.Binary;
  let linkedRows = list === undefined ? [] : createTextListStates(list);
  if (binaryList || list?.rangeType === HmiListRangeType.Bit) {
    const lastIndex = binaryList ? 31 : 1;
    linkedRows = linkedRows.filter(state => state.value !== undefined && Number.isInteger(state.value) && state.value >= 0 && state.value <= lastIndex);
  }
  const hasLinkedRows = linkedRows.length !== 0;
  const selectedFields = !hasLinkedRows && selectionGroup instanceof HmiListBox
    ? resolveSelectionMaskSnapshot(selectionGroup.selectedFields, context)
      ?? getStaticValue(selectionGroup.selectedFields)
    : undefined;
  const selectedValue = selectionGroup.indicator !== undefined
    ? getStaticValue(selectionGroup.indicator)
    : getStaticValue(selectionGroup.value);
  let selectedIndex = getStaticValue(selectionGroup.selectedIndex) ?? -1;
  let rows: readonly HmiState[];
  let selectedState: HmiState | undefined;
  if (hasLinkedRows) {
    const output = resolveFiniteTagSnapshotNumber(selectionGroup.textListOutputValue, context);
    const bits = binaryList ? toSelectionMask(output) : undefined;
    const matchValue = binaryList
      ? bits !== undefined && bits !== 0 && (bits & (bits - 1)) === 0 ? 31 - Math.clz32(bits) : undefined
      : output;
    selectedState = linkedRows.find(state => matchValue !== undefined && matchesStateValue(state, matchValue))
      ?? linkedRows.find(state => state.isDefault);
    rows = getSortedTextListStates(linkedRows, resolveTextListSort(selectionGroup.textListSort, context), context);
  } else {
    rows = getInlineSelectionRows(selectionGroup, context, 32000);
    if (selectedFields === undefined && selectionGroup.selectedRowNumber !== undefined) {
      const row = resolveFiniteTagSnapshotNumber(selectionGroup.selectedRowNumber, context);
      if (row >= 1 && row <= rows.length && Number.isInteger(row)) selectedIndex = row - 1;
    }
    selectedState = rows.find(candidate => selectedValue !== undefined && candidate.value === selectedValue)
      ?? (selectedIndex >= 0 && selectedIndex < rows.length ? rows[selectedIndex] : undefined)
      ?? rows[0];
  }

  html.push("<select");
  appendCommonAttributes(html, selectionGroup, context, true,
    selectedFields === undefined ? createStateStyle(selectedState) : undefined);
  if (selectionGroup instanceof HmiListBox) appendAttribute(html, "size", "2");
  if (selectedFields !== undefined) appendAttribute(html, "multiple", "multiple");
  if (getStaticValue(selectionGroup.enabled) === false) appendAttribute(html, "disabled", "disabled");
  html.push(">");
  if (hasLinkedRows && selectedState === undefined)
    html.push('<option value="" disabled="disabled" hidden="hidden" selected="selected"></option>');
  for (const [index, state] of rows.entries()) {
    html.push("<option");
    if (state.value !== undefined)
      appendAttribute(html, "value", toCss(hasLinkedRows && binaryList ? 2 ** state.value : state.value));
    appendAttribute(html, "style", createStateStyle(state) ?? undefined);
    appendAttribute(html, "data-image-name", state.imageName ?? state.image?.imageName);
    if (selectedFields !== undefined
      ? index < 32 && ((selectedFields >>> index) & 1) !== 0
      : state === selectedState)
      appendAttribute(html, "selected", "selected");
    html.push(">");
    appendMultilingualText(html, state.text, context);
    html.push("</option>");
  }
  html.push("</select>");
}

function getInlineSelectionRows(selectionGroup: HmiSelectionGroupBase, context: HmiHtmlConvertContext, maxCount: number): readonly HmiState[] {
  const { states } = selectionGroup;
  if (!states.length && selectionGroup.items.length) {
    return selectionGroup.items.slice(0, maxCount).map((item, index) => Object.assign(new HmiState(), {
      value: index,
      text: HmiMultilingualText.fromText(item.text ?? ""),
      image: item.image,
    }));
  }
  const count = tryResolveTagSnapshotValue(selectionGroup.configuredStateCount, context,
    snapshot => typeof snapshot === "boolean" ? undefined : tryConvertFaceplateDoubleValue(snapshot));
  if (count === undefined || !Number.isInteger(count) || count < 1 || count > maxCount || count === states.length)
    return states;

  return Array.from({ length: count }, (_, index) => states[index] ?? Object.assign(new HmiState(), { value: index }));
}

async function appendSelectionGroupItem(
  html: string[],
  item: HmiSelectionGroupItem,
  project: IHmiProject | undefined,
  context: HmiHtmlConvertContext,
  signal?: AbortSignal,
): Promise<void> {
  html.push("<span slot=\"item\"");
  appendAttribute(html, "text", item.text);
  appendAttribute(html, "image", await resolveImageUri(item.image, project, signal, context.options.cultureLcid));
  appendAttribute(html, "image-name", item.imageName ?? item.image?.imageName);
  html.push("></span>");
}

function reportItemDiagnostic(item: HmiScreenItemBase, context: HmiHtmlConvertContext, route: string, placeholder = false): void {
  const observer = context.options.itemDiagnostic;
  if (observer === undefined) return;
  const diagnostic = new HmiHtmlItemDiagnostic();
  diagnostic.itemId = item.id;
  diagnostic.itemName = item.name;
  diagnostic.modelType = item.constructor.name;
  diagnostic.hmiObjectType = item.hmiObjectType;
  diagnostic.sourceFormat = item.sourceFormat;
  diagnostic.nativeTypeName = item.sourceProperties["TiaTypeName"];
  diagnostic.nativeSubtype = item.sourceProperties["Subtype"];
  diagnostic.nativeClassName = item.sourceProperties["WinCC.Object.ClassName"];
  diagnostic.nativeClassId = item.sourceProperties["WinCC.Object.ClassId"];
  diagnostic.rendererRoute = route;
  diagnostic.isPlaceholder = placeholder;
  diagnostic.childCount = item instanceof HmiContainerBase || item instanceof HmiLayoutContainerBase ? item.items.length : 0;
  diagnostic.sourcePropertyNames = Object.keys(item.sourceProperties).sort();
  observer(diagnostic);
}

function appendTextBox(html: string[], item: HmiTextBox, context: HmiHtmlConvertContext): void {
  html.push("<textarea");
  const resize = resolveStaticValue(item.resizable, context, tryConvertFaceplateBooleanValue) === true ? "both" : "none";
  appendCommonAttributes(html, item, context, undefined,
    `overflow: auto;resize: ${resize};` + (createTextOrientationStyle(item, context) ?? "") + createTextWrappingStyle(getTextLayoutProperties(item, context).wrapping));
  const wrapping = getStaticValue(getTextLayoutProperties(item, context).wrapping);
  if (wrapping === 0 || wrapping === 1) appendAttribute(html, "wrap", wrapping === 0 ? "off" : "soft");
  if ((resolveStaticValue(item.enabled, context, tryConvertFaceplateBooleanValue) ?? true) === false) appendAttribute(html, "disabled", "disabled");
  if (resolveStaticValue(item.readOnly, context, tryConvertFaceplateBooleanValue) === true) appendAttribute(html, "readonly", "readonly");
  const length = resolveStaticValue(item.fieldLength, context, tryConvertFaceplateInt32Value);
  if (length !== undefined && length > 0) appendAttribute(html, "maxlength", String(length));
  html.push(">");
  const text = resolveStaticValue(item.text, context, tryConvertFaceplateTextValue)?.getText(context.options.cultureLcid) ?? "";
  if (text.startsWith("\n") || text.startsWith("\r")) html.push("\n");
  html.push(escapeHtml(text), "</textarea>");
}

function appendTextBlock(
  html: string[],
  item: HmiScreenItemBase,
  text: HmiProperty<HmiMultilingualText> | undefined,
  context: HmiHtmlConvertContext,
): void {
  const orientation = createTextOrientationStyle(item, context);
  const caption = resolveStaticValue(text, context, tryConvertFaceplateTextValue);
  const layout = getTextLayoutProperties(item, context);
  const plainText = caption?.getText(context.options.cultureLcid);
  const fit = item instanceof HmiText && item.sourceFormat === "TIA WinCC Advanced/Professional"
    && !orientation && getStaticValue(layout.wrapping) !== 1 && getStaticValue(layout.trimming) === undefined
    && !!plainText && !/[\r\n]/.test(plainText) && !caption?.getFormattedText(context.options.cultureLcid);
  html.push("<div");
  appendCommonAttributes(html, item, context, undefined, "overflow: hidden;" + (orientation ?? ""));
  html.push(">");
  if (fit) {
    html.push('<hmi-fit-text data-hmi-text-content style="display:block;min-inline-size:0;max-inline-size:100%;overflow:hidden;white-space:pre;">',
      escapeHtml(plainText), '</hmi-fit-text>');
  } else appendFormattedText(html, item, caption, context);
  html.push("</div>");
}

function getTextLayoutProperties(item: HmiScreenItemBase, context: HmiHtmlConvertContext): { wrapping: HmiProperty<number> | undefined; trimming: HmiProperty<number> | undefined } {
  const source = item instanceof HmiText || item instanceof HmiWidgetBase ? item : undefined;
  return { wrapping: context.effectiveProperties.resolve(item, "TextWrapping", source?.textWrapping), trimming: context.effectiveProperties.resolve(item, "TextTrimming", source?.textTrimming) };
}

function createTextWrappingStyle(wrapping: HmiProperty<number> | undefined): string {
  const mode = getStaticValue(wrapping);
  return mode === 0 ? "white-space: pre;overflow-wrap: normal;word-break: normal;"
    : mode === 1 ? "white-space: pre-wrap;overflow-wrap: normal;word-break: normal;" : "";
}

function appendFormattedText(html: string[], item: HmiScreenItemBase, text: HmiMultilingualText | undefined, context: HmiHtmlConvertContext): void {
  const properties = getTextLayoutProperties(item, context);
  let style = createTextWrappingStyle(properties.wrapping);
  if (style.length === 0 && item instanceof HmiButton && /[\r\n]/.test(text?.getText(context.options.cultureLcid) ?? "")) style = "white-space: pre-line;";
  const trimming = getStaticValue(properties.trimming);
  if (trimming === 0) style += "text-overflow: clip;";
  // CSS ellipsis is reliable for a configured non-wrapping line. Wrapped ellipsis needs separate layout handling.
  else if (trimming === 1 && getStaticValue(properties.wrapping) === 0) style += "text-overflow: ellipsis;";
  if (style.length > 0) html.push('<span data-hmi-text-content style="display: block;min-inline-size: 0;max-inline-size: 100%;overflow: hidden;', style, '">');
  const caption = item instanceof HmiButton ? text?.getText(context.options.cultureLcid) : undefined;
  if (caption && /[\r\n]/.test(caption) && !/<[^>]+>/.test(text?.getFormattedTextBody(context.options.cultureLcid) ?? "")) {
    // Separate line boxes preserve alignment when exporting the rendered panel.
    for (const line of caption.split(/\r\n?|\n/))
      html.push('<span style="display:block">', escapeHtml(line.trim()) || "&#160;", "</span>");
  } else {
    appendMultilingualText(html, text, context);
  }
  if (style.length > 0) html.push("</span>");
}

function createTextOrientationStyle(item: HmiScreenItemBase, context: HmiHtmlConvertContext): string | undefined {
  if (!(item instanceof HmiText)) return undefined;
  const sourceAngle = getStaticValue(item.font?.orientationAngle);
  if (sourceAngle === undefined) return undefined;
  const angle = ((sourceAngle % 360) + 360) % 360;
  if (angle !== 90 && angle !== 270) return undefined;
  const horizontal = getStaticValue(context.effectiveProperties.resolve(item, "HorizontalAlignment", item.horizontalAlignment)) ?? HmiHorizontalAlignment.Left;
  const vertical = getStaticValue(context.effectiveProperties.resolve(item, "VerticalAlignment", item.verticalAlignment)) ?? HmiVerticalAlignment.Top;
  const cross = horizontal === HmiHorizontalAlignment.Left ? (angle === 90 ? "flex-start" : "flex-end")
    : horizontal === HmiHorizontalAlignment.Right ? (angle === 90 ? "flex-end" : "flex-start")
    : horizontal === HmiHorizontalAlignment.Stretch ? "stretch" : "center";
  const main = vertical === HmiVerticalAlignment.Top ? (angle === 90 ? "flex-end" : "flex-start")
    : vertical === HmiVerticalAlignment.Bottom ? (angle === 90 ? "flex-start" : "flex-end") : "center";
  return `writing-mode: ${angle === 90 ? "sideways-lr" : "sideways-rl"};display: flex;text-align: start;justify-content: ${main};align-items: ${cross};`;
}

function appendRectangle(html: string[], rectangle: HmiRectangle, context: HmiHtmlConvertContext): void {
  html.push("<div");
  appendAttribute(html, "id", rectangle.name);
  appendTextAttribute(html, "title", rectangle.toolTipText, context);
  appendStaticAttribute(html, "tabindex", rectangle.tabIndex);
  appendAttribute(html, "data-hmi-security-code", rectangle.securityCode);
  appendDisabledAttribute(html, rectangle, context);
  appendRuntimeKey(html, rectangle, context);
  html.push(" style=\"position: absolute;");
  appendPosition(html, rectangle, context);
  appendDisabledStyle(html, rectangle, context);
  appendOpacity(html, rectangle, context);
  appendDesignShadow(html, rectangle, context);
  appendStyle(html, rectangle, context);
  appendFillAnimationStyle(html, rectangle, context);
  appendRectangleRadius(html, rectangle);
  if (
    rectangle.borderColor === undefined &&
    rectangle.borderWidth === undefined &&
    rectangle.lineColor === undefined &&
    rectangle.lineWidth === undefined
  ) {
    html.push("border: 1px solid #000000;");
  }
  appendItemTransform(html, rectangle, context);
  html.push("\"></div>");
}

/** Eight rows, MSB first. Zero bits paint the pattern color, one bits reveal the configured background. */
function bitmapMarks(item: HmiPaintedScreenItemBase, pattern: HmiFillPattern, color: string): string | undefined {
  const rows = item instanceof HmiBar ? undefined : getStaticValue(item.bitmapPatternRows);
  if (pattern !== HmiFillPattern.Dots || !rows || !/^[0-9a-f]{16}$/i.test(rows)) return undefined;
  let path = "";
  for (let y = 0; y < 8; y++) {
    const row = parseInt(rows.slice(y * 2, y * 2 + 2), 16);
    for (let x = 0; x < 8; x++) {
      if (!(row & (128 >> x))) path += `M${x} ${y}h1v1h-1Z`;
    }
  }
  return `<path shape-rendering="crispEdges" fill="${color}" d="${path}"/>`;
}

function appendFillPatternStyle(html: string[], item: HmiPaintedScreenItemBase, context: HmiHtmlConvertContext, surfaceOpacity = 1): void {
  const pattern = getFillPattern(item, context);
  if (pattern === undefined) return;
  const color = getPatternColor(item, context);
  const bitmap = bitmapMarks(item, pattern, withSurfaceOpacity(colorToCss(color), surfaceOpacity));
  if (bitmap !== undefined) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8">${bitmap}</svg>`;
    const x = -getStaticValueOrDefault(item.x, 0) - context.positionOffsetX;
    const y = -getStaticValueOrDefault(item.y, 0) - context.positionOffsetY;
    html.push(`background-image: url(data:image/svg+xml,${encodeURIComponent(svg).replaceAll("(", "%28").replaceAll(")", "%29")});`,
      `background-size: 8px 8px;background-origin: border-box;background-position: ${toCss(x)}px ${toCss(y)}px;`);
    return;
  }
  appendFillPatternCss(html, pattern, color, surfaceOpacity);
}

function appendFillPatternCss(html: string[], pattern: HmiFillPattern, patternColor: HmiColor, surfaceOpacity = 1): void {
  if (pattern === HmiFillPattern.Solid || String(pattern).startsWith("Gradient")) return;
  if (pattern === HmiFillPattern.Transparent) {
    html.push("background-color: transparent;");
    return;
  }

  const color = withSurfaceOpacity(colorToCss(patternColor), surfaceOpacity);
  let image: string;
  switch (pattern) {
    case HmiFillPattern.Checkers:
    case HmiFillPattern.CheckersFiner:
      image = `conic-gradient(${color} 25%, transparent 0 50%, ${color} 0 75%, transparent 0)`;
      break;
    case HmiFillPattern.Horizontal:
      image = `repeating-linear-gradient(to bottom, ${color} 0 1px, transparent 1px 6px)`;
      break;
    case HmiFillPattern.WideHorizontal:
      image = `repeating-linear-gradient(to bottom, ${color} 0 2px, transparent 2px 6px)`;
      break;
    case HmiFillPattern.Vertical:
      image = `repeating-linear-gradient(to right, ${color} 0 1px, transparent 1px 6px)`;
      break;
    case HmiFillPattern.WideVertical:
      image = `repeating-linear-gradient(to right, ${color} 0 2px, transparent 2px 6px)`;
      break;
    case HmiFillPattern.BackwardDiagonal:
    case HmiFillPattern.DiagonalLeftToRight:
    case HmiFillPattern.Diagonal:
      image = `repeating-linear-gradient(135deg, ${color} 0 1px, transparent 1px 6px)`;
      break;
    case HmiFillPattern.WideDiagonalLeftToRight:
      image = `repeating-linear-gradient(135deg, ${color} 0 2px, transparent 2px 6px)`;
      break;
    case HmiFillPattern.ForwardDiagonal:
    case HmiFillPattern.DiagonalRightToLeft:
      image = `repeating-linear-gradient(45deg, ${color} 0 1px, transparent 1px 6px)`;
      break;
    case HmiFillPattern.WideDiagonalRightToLeft:
      image = `repeating-linear-gradient(45deg, ${color} 0 2px, transparent 2px 6px)`;
      break;
    case HmiFillPattern.DiagonalCross:
    case HmiFillPattern.DiagonalCrossFiner:
    case HmiFillPattern.DiagonalCrossBold:
      image = `repeating-linear-gradient(45deg, ${color} 0 1px, transparent 1px 6px), repeating-linear-gradient(135deg, ${color} 0 1px, transparent 1px 6px)`;
      break;
    case HmiFillPattern.Bricks:
    case HmiFillPattern.BricksDiagonal:
      image = `linear-gradient(${color} 1px, transparent 1px), linear-gradient(90deg, ${color} 1px, transparent 1px)`;
      break;
    case HmiFillPattern.HorizontalDifferentLines:
      image = `repeating-linear-gradient(to bottom, ${color} 0 1px, transparent 1px 4px, ${color} 4px 6px, transparent 6px 10px)`;
      break;
    case HmiFillPattern.Cross:
    case HmiFillPattern.SmallBoxes:
    case HmiFillPattern.MediumBoxes:
    case HmiFillPattern.LargeBoxes:
      image = `linear-gradient(${color} 1px, transparent 1px), linear-gradient(90deg, ${color} 1px, transparent 1px)`;
      break;
    case HmiFillPattern.Ovals:
      image = `radial-gradient(ellipse at center, transparent 0 35%, ${color} 36% 45%, transparent 46%)`;
      break;
    case HmiFillPattern.Diamonds:
      image = `linear-gradient(45deg, transparent 42%, ${color} 43% 57%, transparent 58%), linear-gradient(-45deg, transparent 42%, ${color} 43% 57%, transparent 58%)`;
      break;
    case HmiFillPattern.Scales:
      image = `radial-gradient(ellipse at 50% 0%, transparent 0 45%, ${color} 46% 52%, transparent 53%)`;
      break;
    case HmiFillPattern.Waves:
      image = `radial-gradient(ellipse at 50% 100%, transparent 0 42%, ${color} 43% 50%, transparent 51%)`;
      break;
    default:
      image = `radial-gradient(circle, ${color} 0 1px, transparent 1px)`;
      break;
  }
  html.push(`background-image: ${image};`);
  const size = pattern === HmiFillPattern.CheckersFiner || pattern === HmiFillPattern.DiagonalCrossFiner || pattern === HmiFillPattern.SmallBoxes
    ? "4px 4px"
    : pattern === HmiFillPattern.LargeBoxes || pattern === HmiFillPattern.Ovals || pattern === HmiFillPattern.Scales || pattern === HmiFillPattern.Waves
      ? "12px 12px"
      : "8px 8px";
  html.push(`background-size: ${size};`);
}

interface ColorGradientSource {
  fillPattern?: HmiProperty<HmiFillPattern>;
  alternateBackgroundColor?: HmiProperty<HmiColor>;
  backgroundColor?: HmiProperty<HmiColor>;
  firstGradientColor?: HmiProperty<HmiColor>;
  firstGradientOffset?: HmiProperty<number>;
  middleGradientColor?: HmiProperty<HmiColor>;
  secondGradientColor?: HmiProperty<HmiColor>;
  secondGradientOffset?: HmiProperty<number>;
  useFirstGradient?: HmiProperty<boolean>;
  useSecondGradient?: HmiProperty<boolean>;
  gradientDirection?: HmiProperty<HmiGradientDirection>;
}

interface ColorGradient {
  direction: HmiGradientDirection;
  stops: Array<{ color: HmiColor; offset: number }>;
}

function getColorGradient(item: HmiPaintedScreenItemBase | HmiScreenBase): ColorGradient | undefined {
  if (item instanceof HmiScreenBase || item instanceof HmiShapeBase || item instanceof HmiWidgetBase || item instanceof HmiWindowBase)
    return createColorGradient(item);
  return undefined;
}

function createColorGradient(source: ColorGradientSource): ColorGradient | undefined {
  const firstColor = getStaticValue(source.firstGradientColor);
  const secondColor = getStaticValue(source.secondGradientColor);
  const firstEnabled = getStaticValueOrDefault(source.useFirstGradient, false) && firstColor !== undefined;
  const secondEnabled = getStaticValueOrDefault(source.useSecondGradient, false) && secondColor !== undefined;
  if (!firstEnabled && !secondEnabled) {
    const directions: Partial<Record<HmiFillPattern, HmiGradientDirection>> = {
      [HmiFillPattern.GradientHorizontal]: HmiGradientDirection.HorizontalFromLeft,
      [HmiFillPattern.GradientVertical]: HmiGradientDirection.VerticalFromTop,
      [HmiFillPattern.GradientForwardDiagonal]: HmiGradientDirection.DiagonalUp,
      [HmiFillPattern.GradientBackwardDiagonal]: HmiGradientDirection.DiagonalDown,
    };
    const pattern = getStaticValue(source.fillPattern), direction = pattern === undefined ? undefined : directions[pattern];
    const start = getStaticValue(source.backgroundColor), end = getStaticValue(source.alternateBackgroundColor);
    return direction !== undefined && start && end ? { direction, stops: [{color: start, offset: 0}, {color: end, offset: 100}] } : undefined;
  }

  const middle = getStaticValue(source.middleGradientColor)
    ?? getStaticValue(source.backgroundColor)
    ?? firstColor
    ?? secondColor;
  if (middle === undefined) return undefined;

  const firstOffset = Math.min(Math.max(getStaticValueOrDefault(source.firstGradientOffset, 50), 0), 100);
  const secondOffset = Math.min(Math.max(getStaticValueOrDefault(source.secondGradientOffset, 50), 0), 100);
  const stops: ColorGradient["stops"] = [
    { color: firstEnabled ? firstColor! : middle, offset: 0 },
  ];
  if (firstEnabled && secondEnabled) {
    stops.push({ color: middle, offset: Math.min(firstOffset, secondOffset) });
    stops.push({ color: middle, offset: Math.max(firstOffset, secondOffset) });
  } else {
    stops.push({ color: middle, offset: firstEnabled ? firstOffset : secondOffset });
  }
  stops.push({ color: secondEnabled ? secondColor! : middle, offset: 100 });
  return {
    direction: getStaticValue(source.gradientDirection) ?? HmiGradientDirection.HorizontalFromLeft,
    stops,
  };
}

function appendColorGradientStyle(html: string[], gradient: ColorGradient | undefined, property = "background-image", surfaceOpacity = 1): void {
  if (gradient === undefined) return;
  const stops = gradient.stops.map(stop => `${withSurfaceOpacity(colorToCss(stop.color), surfaceOpacity)} ${toCss(stop.offset)}%`).join(", ");
  html.push(`${property}: linear-gradient(${gradientDirectionToCss(gradient.direction)}, ${stops});`);
  if (property === "background-image")
    html.push("background-size: 100% 100%;background-repeat: no-repeat;");
}

function gradientDirectionToCss(direction: HmiGradientDirection): string {
  switch (direction) {
    case HmiGradientDirection.HorizontalFromRight:
      return "to left";
    case HmiGradientDirection.VerticalFromTop:
    case HmiGradientDirection.VerticalFromCenter:
      return "to bottom";
    case HmiGradientDirection.VerticalFromBottom:
      return "to top";
    case HmiGradientDirection.DiagonalUp:
      return "to top right";
    case HmiGradientDirection.DiagonalDown:
      return "to bottom right";
    default:
      return "to right";
  }
}

function appendFillAnimationStyle(html: string[], item: HmiShapeBase, context: HmiHtmlConvertContext): void {
  if (getFillPattern(item, context) === HmiFillPattern.Transparent) return;
  const percentage = tryGetFillPercentage(item, context);
  const fillColor = getFillColor(item, context);
  if (percentage === undefined || fillColor === undefined) return;

  let direction: string;
  switch (resolveFillAnimationDirection(item.fillAnimation, context)) {
    case HmiFillDirection.Up:
      direction = "to top";
      break;
    case HmiFillDirection.Down:
      direction = "to bottom";
      break;
    case HmiFillDirection.Left:
      direction = "to left";
      break;
    default:
      direction = "to right";
      break;
  }
  const blink = resolveColorFlash(getFillColorProperty(item, context), context);
  const color = blink ? `var(--hmi-level-fill-color, ${colorToCss(blink.primary)})` : colorToCss(fillColor);
  html.push("background-color: transparent;");
  html.push(`background-image: linear-gradient(${direction}, ${color} 0%, ${color} ${toCss(percentage)}%, transparent ${toCss(percentage)}%, transparent 100%);`);
}

function appendRectangleRadius(html: string[], rectangle: HmiRectangle): void {
  if (rectangle.cornerRadius === undefined && rectangle.topLeftRadius === undefined &&
      rectangle.topRightRadius === undefined && rectangle.bottomRightRadius === undefined &&
      rectangle.bottomLeftRadius === undefined) return;

  const uniform = Math.max(0, getStaticValue(rectangle.cornerRadius) ?? 0);
  const fallback = { x: uniform, y: uniform };
  const topLeft = getStaticValue(rectangle.topLeftRadius) ?? fallback;
  const topRight = getStaticValue(rectangle.topRightRadius) ?? fallback;
  const bottomRight = getStaticValue(rectangle.bottomRightRadius) ?? fallback;
  const bottomLeft = getStaticValue(rectangle.bottomLeftRadius) ?? fallback;
  html.push(
    "border-radius: ",
    `${toCss(Math.max(0, topLeft.x))}px ${toCss(Math.max(0, topRight.x))}px `,
    `${toCss(Math.max(0, bottomRight.x))}px ${toCss(Math.max(0, bottomLeft.x))}px / `,
    `${toCss(Math.max(0, topLeft.y))}px ${toCss(Math.max(0, topRight.y))}px `,
    `${toCss(Math.max(0, bottomRight.y))}px ${toCss(Math.max(0, bottomLeft.y))}px;`,
  );
}

function appendImage(
  html: string[],
  item: HmiScreenItemBase,
  uri: string | undefined,
  context: HmiHtmlConvertContext,
): void {
  if (!uri?.trim()) {
    appendDiv(html, item, undefined, undefined, context);
    return;
  }

  if (item instanceof HmiGraphicView && item.imageOverflowPadding !== undefined) {
    const extent = (value: number | undefined): number => Number.isFinite(value) ? Math.max(0, value!) : 0;
    const padding = item.imageOverflowPadding;
    const left = extent(getStaticValue(padding.left)), top = extent(getStaticValue(padding.top));
    const right = extent(getStaticValue(padding.right)), bottom = extent(getStaticValue(padding.bottom));
    const width = extent(getStaticValue(item.width)), height = extent(getStaticValue(item.height));
    html.push("<div");
    appendCommonAttributes(html, item, context, true, "overflow: visible;");
    html.push("><img");
    appendAttribute(html, "data-hmi-graphic-overflow-image", "true");
    appendImageSource(html, uri, graphicImageColorKey(item));
    appendAttribute(html, "style", `position: absolute; left: ${toCss(-left)}px; top: ${toCss(-top)}px; width: ${toCss(extent(width + left + right))}px; height: ${toCss(extent(height + top + bottom))}px; max-width: none; display: block;`);
    html.push("></div>");
    return;
  }
  let imageLayoutStyle: string | undefined;
  if (item instanceof HmiGraphicView && (item.imageScaled !== undefined || item.imageKeepAspectRatio !== undefined || item.imageHorizontalAlignment !== undefined || item.imageVerticalAlignment !== undefined)) {
    const keep = getStaticValue(item.imageKeepAspectRatio) ?? false, scaled = getStaticValue(item.imageScaled) ?? true;
    const horizontal = getStaticValue(item.imageHorizontalAlignment) ?? HmiHorizontalAlignment.Center;
    const vertical = getStaticValue(item.imageVerticalAlignment) ?? HmiVerticalAlignment.Center;
    const x = horizontal === HmiHorizontalAlignment.Left ? 0 : horizontal === HmiHorizontalAlignment.Right ? 100 : 50;
    const y = vertical === HmiVerticalAlignment.Top ? 0 : vertical === HmiVerticalAlignment.Bottom ? 100 : 50;
    imageLayoutStyle = `object-fit: ${!scaled ? 'none' : keep ? 'contain' : 'fill'}; object-position: ${x}% ${y}%;`;
    if (item.imageKeepAspectRatio !== undefined) {
      const normalized = tryOverrideSvgImageAspectRatio(uri, keep);
      if (normalized === undefined) { appendDiv(html, item, context.options.unsupportedItemPlaceholderCssClass, 'Graphic image', context); return; }
      uri = normalized;
    }
  }
  html.push("<img");
  appendCommonAttributes(html, item, context, undefined, imageLayoutStyle);
  appendImageSource(html, uri, item instanceof HmiGraphicView ? graphicImageColorKey(item) : undefined);
  html.push(">");
}

function graphicImageColorKey(graphicView: HmiGraphicView): HmiColor | undefined {
  return getStaticValue(graphicView.imageBackgroundTransparent) === true ? getStaticValue(graphicView.imageBackgroundColor) : undefined;
}

function appendImageSource(html: string[], uri: string | undefined, key?: HmiColor): void {
  if (key === undefined) {
    appendAttribute(html, "src", uri);
    return;
  }
  appendAttribute(html, "data-hmi-image-src", uri);
  appendAttribute(html, "data-hmi-image-color-key", `${key.red},${key.green},${key.blue}`);
}

function appendSymbolLibraryControl(
  html: string[],
  symbolLibraryControl: HmiSymbolLibraryControl,
  context: HmiHtmlConvertContext,
): void {
  let symbolImage = symbolLibraryControl.symbol;
  const appearance = getStaticValue(symbolLibraryControl.symbolAppearance ?? symbolLibraryControl.fillColorMode) ?? HmiSymbolLibraryFillColorMode.Original;
  const flip = getStaticValue(symbolLibraryControl.flip) ?? HmiSymbolLibraryFlip.None;
  const rotation = getStaticValue(symbolLibraryControl.rotation) ?? HmiSymbolLibraryRotation.Angle0;
  const wmf = !!symbolImage && (symbolImage.imageType === HmiImageType.Wmf || getImageExtension(symbolImage)?.toLowerCase() === '.wmf' || !!symbolImage.mimeType?.toLowerCase().includes('wmf'));
  if (symbolImage && wmf && (appearance !== HmiSymbolLibraryFillColorMode.Original || flip !== HmiSymbolLibraryFlip.None || rotation !== HmiSymbolLibraryRotation.Angle0)) {
    const colorProperty = symbolLibraryControl.foreColor ?? symbolLibraryControl.fillColor ?? symbolLibraryControl.foregroundColor;
    const color = getStaticValue(colorProperty);
    // Keep the embedded graphic visible until its dynamic color has a process value.
    const pendingColor = color === undefined && colorProperty !== undefined && colorProperty.kind !== HmiPropertyKind.Static;
    let colored = SymbolLibraryMetafileColorizer.tryRecolor(symbolImage.data,
      pendingColor && (appearance === HmiSymbolLibraryFillColorMode.Solid || appearance === HmiSymbolLibraryFillColorMode.Shaded) ? HmiSymbolLibraryFillColorMode.Original : appearance, color);
    if (colored && (flip !== HmiSymbolLibraryFlip.None || rotation !== HmiSymbolLibraryRotation.Angle0))
      colored = SymbolLibraryMetafileTransformer.tryTransform(colored, flip, rotation);
    if (!colored) {
      appendDiv(html, symbolLibraryControl, context.options.unsupportedItemPlaceholderCssClass, 'Symbol library control', context);
      return;
    }
    symbolImage = Object.assign(new HmiImage(), {id: symbolImage.id, name: symbolImage.name, imageType: symbolImage.imageType, mimeType: symbolImage.mimeType, data: colored});
  }
  const symbolSvg = resolveImageSvg(symbolImage);
  const blink = getStaticValue(symbolLibraryControl.blinkMode) ?? HmiSymbolLibraryBlinkMode.NoFlashing;
  if (blink !== HmiSymbolLibraryBlinkMode.NoFlashing) {
    const speed = getStaticValue(symbolLibraryControl.blinkSpeed) ?? HmiSymbolLibraryBlinkSpeed.Medium;
    let interval = speed === HmiSymbolLibraryBlinkSpeed.Fast ? 250 : speed === HmiSymbolLibraryBlinkSpeed.Medium ? 500 : speed === HmiSymbolLibraryBlinkSpeed.Slow ? 1000 : 0;
    if (symbolLibraryControl.blinkIntervalMilliseconds !== undefined) interval = getStaticValue(symbolLibraryControl.blinkIntervalMilliseconds) ?? 0;
    const normal = createSymbolLibraryMarkup(symbolImage, symbolLibraryControl);
    let alternate: string | undefined;
    if ((blink === HmiSymbolLibraryBlinkMode.Solid || blink === HmiSymbolLibraryBlinkMode.Shaded) && wmf && symbolLibraryControl.symbol) {
      let bytes = SymbolLibraryMetafileColorizer.tryRecolor(symbolLibraryControl.symbol.data,
        blink === HmiSymbolLibraryBlinkMode.Solid ? HmiSymbolLibraryFillColorMode.Solid : HmiSymbolLibraryFillColorMode.Shaded, getStaticValue(symbolLibraryControl.blinkColor));
      if (bytes) bytes = SymbolLibraryMetafileTransformer.tryTransform(bytes, flip, rotation);
      if (bytes) alternate = createSymbolLibraryMarkup(Object.assign(new HmiImage(), {imageType: HmiImageType.Wmf, data: bytes}), symbolLibraryControl);
    }
    if (!Number.isInteger(interval) || interval <= 0 || interval > 0x3fffffff || !normal || (blink !== HmiSymbolLibraryBlinkMode.Invisible && !alternate)) {
      appendDiv(html, symbolLibraryControl, context.options.unsupportedItemPlaceholderCssClass, 'Symbol library control', context); return;
    }
    html.push('<div');
    appendSymbolLibraryAttributes(html, symbolLibraryControl, context, wmf);
    appendAttribute(html, 'data-hmi-symbol-blink-interval', String(interval)); html.push('>');
    html.push('<style>@keyframes hmi-symbol-on{0%{opacity:1}50%{opacity:0}100%{opacity:1}}@keyframes hmi-symbol-off{0%{opacity:0}50%{opacity:1}100%{opacity:0}}@media(prefers-reduced-motion:reduce){[data-hmi-symbol-phase=normal]{animation:none!important;opacity:1!important}[data-hmi-symbol-phase=alternate]{animation:none!important;opacity:0!important}}</style>');
    // Native initial flag is one: colored modes begin on BlinkColor, invisible begins visible.
    // Reduced-motion users always receive the normal appearance.
    const invisible = blink === HmiSymbolLibraryBlinkMode.Invisible;
    html.push(`<div data-hmi-symbol-phase="normal" style="position: absolute; inset: 0; opacity: ${invisible ? 1 : 0}; animation: ${invisible ? 'hmi-symbol-on' : 'hmi-symbol-off'} ${interval * 2}ms step-end infinite;">${normal}</div>`);
    if (alternate) html.push(`<div data-hmi-symbol-phase="alternate" aria-hidden="true" style="position: absolute; inset: 0; opacity: 1; animation: hmi-symbol-on ${interval * 2}ms step-end infinite;">${alternate}</div>`);
    html.push('</div>'); return;
  }
  if (symbolLibraryControl.rasterLayout !== undefined) {
    const markup = createSymbolLibraryMarkup(symbolImage, symbolLibraryControl);
    if (!markup) { appendDiv(html, symbolLibraryControl, context.options.unsupportedItemPlaceholderCssClass, 'Symbol library control', context); return; }
    html.push('<div'); appendSymbolLibraryAttributes(html, symbolLibraryControl, context, wmf);
    html.push('>', markup, '</div>'); return;
  }
  if (symbolSvg?.trim()) {
    html.push("<div");
    appendSymbolLibraryAttributes(html, symbolLibraryControl, context, wmf);
    html.push(">");
    html.push(normalizeEmbeddedSymbolSvg(symbolSvg, symbolLibraryControl));
    html.push("</div>");
    return;
  }

  const imageUri = resolveImageUriFromImage(symbolImage);
  if (!imageUri?.trim()) {
    appendDiv(html, symbolLibraryControl, context.options.unsupportedItemPlaceholderCssClass, "Symbol library control", context);
    return;
  }

  html.push("<div");
  appendSymbolLibraryAttributes(html, symbolLibraryControl, context, wmf);
  html.push(">");
  html.push("<img");
  appendAttribute(html, "src", imageUri);
  appendAttribute(html, "alt", symbolLibraryControl.symbol?.name ?? symbolLibraryControl.name);
  appendAttribute(html, "data-hmi-symbol-id", symbolLibraryControl.symbolId);
  html.push(" style=\"width: 100%; height: 100%; display: block;");
  html.push(getStaticValueOrDefault(symbolLibraryControl.fixedAspectRatio, false) ? "object-fit: contain;" : "object-fit: fill;");
  html.push("\">");
  html.push("</div>");
}

function createSymbolLibraryMarkup(image: HmiImage | undefined, control: HmiSymbolLibraryControl): string | undefined {
  if (control.rasterLayout !== undefined) {
    const layout = getStaticValue(control.rasterLayout), rasterUri = resolveImageUriFromImage(image);
    if (!rasterUri?.trim() || !Object.values(HmiSymbolLibraryRasterLayout).includes(layout!)) return undefined;
    if (layout === HmiSymbolLibraryRasterLayout.Tile) {
      const tile = ['<div data-hmi-symbol-tile="true" role="img"'];
      appendAttribute(tile, 'aria-label', image?.name ?? control.name);
      appendAttribute(tile, 'style', `width: 100%; height: 100%; image-rendering: pixelated; background-repeat: repeat; background-position: 0 0; background-size: auto; background-image: url("${rasterUri}");`);
      return [...tile, '></div>'].join('');
    }
    const raster = ['<img']; appendAttribute(raster, 'src', rasterUri); appendAttribute(raster, 'alt', image?.name ?? control.name);
    if (layout === HmiSymbolLibraryRasterLayout.Stretch)
      return [...raster, ' style="width: 100%; height: 100%; display: block; object-fit: fill; image-rendering: pixelated;">'].join('');
    // Native downscale uses an integer ratio scaled by 1000 and integer centering.
    if (image?.imageType !== HmiImageType.Bmp || image.data.length < 54 || image.data[0] !== 66 || image.data[1] !== 77) return undefined;
    const data = new DataView(image.data.buffer, image.data.byteOffset, image.data.byteLength);
    const imageWidth = data.getInt32(18, true), imageHeight = data.getInt32(22, true);
    const width = Math.trunc(getStaticValue(control.width) ?? 0), height = Math.trunc(getStaticValue(control.height) ?? 0);
    const limit = Math.trunc(0x7fffffff / 1000);
    if (imageWidth <= 0 || imageHeight <= 0 || !Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0 || width > limit || height > limit || imageWidth > limit) return undefined;
    let drawWidth = imageWidth, drawHeight = imageHeight;
    if (imageWidth > width || imageHeight > height) {
      const ratio = Math.trunc(imageWidth * 1000 / imageHeight); if (!ratio) return undefined;
      drawWidth = width; drawHeight = height;
      if (Math.trunc(width * 1000 / height) < ratio) drawHeight = Math.trunc(width * 1000 / ratio);
      else drawWidth = Math.trunc(height * ratio / 1000);
    }
    const left = Math.trunc((width - drawWidth) / 2), top = Math.trunc((height - drawHeight) / 2);
    appendAttribute(raster, 'style', `position: absolute; left: ${left}px; top: ${top}px; width: ${drawWidth}px; height: ${drawHeight}px; image-rendering: pixelated;`);
    return [...raster, '>'].join('');
  }
  const svg = resolveImageSvg(image);
  if (svg?.trim()) return normalizeEmbeddedSymbolSvg(svg, control);
  const uri = resolveImageUriFromImage(image);
  if (!uri?.trim()) return undefined;
  const html = ['<img'];
  appendAttribute(html, 'src', uri); appendAttribute(html, 'alt', image?.name ?? control.name);
  appendAttribute(html, 'data-hmi-symbol-id', control.symbolId);
  html.push(' style="width: 100%; height: 100%; display: block;', getStaticValueOrDefault(control.fixedAspectRatio, false) ? 'object-fit: contain;' : 'object-fit: fill;', '">');
  return html.join('');
}

function normalizeEmbeddedSymbolSvg(svg: string, symbolLibraryControl: HmiSymbolLibraryControl): string {
  const svgStart = svg.toLowerCase().indexOf("<svg");
  if (svgStart < 0) {
    return svg;
  }

  const svgTagEnd = svg.indexOf(">", svgStart);
  if (svgTagEnd < 0) {
    return svg;
  }

  let rootTag = svg.substring(svgStart, svgTagEnd);
  const aspectRatio = getStaticValueOrDefault(symbolLibraryControl.fixedAspectRatio, false) ? "xMidYMid meet" : "none";
  if (tryGetAttributeValue(rootTag, "preserveAspectRatio") !== undefined)
    rootTag = replaceAttributeValue(rootTag, 0, rootTag.length, "preserveAspectRatio", aspectRatio);
  const existingStyle = tryGetAttributeValue(rootTag, "style");
  const normalizedStyle = appendCssDeclaration(
    existingStyle,
    "width: 100%; height: 100%; display: block;",
  );
  const attributes: string[] = [];
  if (existingStyle === undefined) {
    attributes.push(` style="${escapeHtml(normalizedStyle)}"`);
  } else {
    rootTag = replaceAttributeValue(rootTag, 0, rootTag.length, "style", normalizedStyle);
  }
  if (!/preserveAspectRatio\s*=/i.test(rootTag)) {
    attributes.push(` preserveAspectRatio="${aspectRatio}"`);
  }
  if (symbolLibraryControl.symbolId?.trim()) {
    attributes.push(` data-hmi-symbol-id="${escapeHtml(symbolLibraryControl.symbolId)}"`);
  }

  return svg.slice(0, svgStart) + rootTag + attributes.join("") + svg.slice(svgTagEnd);
}

function tryGetAttributeValue(tag: string, attributeName: string): string | undefined {
  const pattern = new RegExp(`${attributeName}\\s*=\\s*"([^"]*)"`, "i");
  return pattern.exec(tag)?.[1];
}

function appendCssDeclaration(existingStyle: string | undefined, declaration: string): string {
  if (!existingStyle?.trim()) {
    return declaration;
  }

  return `${existingStyle}${existingStyle.trimEnd().endsWith(";") ? " " : "; "}${declaration}`;
}

function replaceAttributeValue(
  value: string,
  tagStart: number,
  tagEnd: number,
  attributeName: string,
  attributeValue: string,
): string {
  const tag = value.substring(tagStart, tagEnd);
  const match = new RegExp(`${attributeName}\\s*=\\s*"([^"]*)"`, "i").exec(tag);
  if (match?.index === undefined) {
    return value;
  }

  const valueStart = tagStart + match.index + match[0].indexOf("\"") + 1;
  const valueEnd = valueStart + match[1].length;
  return value.substring(0, valueStart) + escapeHtml(attributeValue) + value.substring(valueEnd);
}

function appendSymbolLibraryAttributes(
  html: string[],
  symbolLibraryControl: HmiSymbolLibraryControl,
  context: HmiHtmlConvertContext,
  transformGeometry = false,
): void {
  appendAttribute(html, "id", symbolLibraryControl.name);
  appendTextAttribute(html, "title", symbolLibraryControl.toolTipText, context);
  appendStaticAttribute(html, "tabindex", symbolLibraryControl.tabIndex);
  appendAttribute(html, "data-hmi-security-code", symbolLibraryControl.securityCode);
  appendDisabledAttribute(html, symbolLibraryControl, context);
  appendRuntimeKey(html, symbolLibraryControl, context);
  appendAttribute(html, "data-hmi-symbol-id", symbolLibraryControl.symbolId);
  appendAttribute(html, "data-hmi-symbol-appearance", formatAttributeValue(getStaticValue(symbolLibraryControl.symbolAppearance)));
  appendAttribute(html, "data-hmi-fill-color-mode", formatAttributeValue(getStaticValue(symbolLibraryControl.fillColorMode)));
  appendAttribute(html, "data-hmi-blink-mode", formatAttributeValue(getStaticValue(symbolLibraryControl.blinkMode)));
  html.push(" style=\"position: absolute; overflow: hidden;");
  appendPosition(html, symbolLibraryControl, context);
  appendDisabledStyle(html, symbolLibraryControl, context);
  appendOpacity(html, symbolLibraryControl, context);
  appendDesignShadow(html, symbolLibraryControl, context);
  if (
    getStaticValueOrDefault(symbolLibraryControl.backFillStyle, HmiSymbolLibraryBackFillStyle.Transparent) ===
      HmiSymbolLibraryBackFillStyle.Solid &&
    getStaticValue(symbolLibraryControl.backColor) !== undefined
  ) {
    html.push(`background-color: ${colorToCss(getStaticValue(symbolLibraryControl.backColor)!)};`);
  }
  if (!transformGeometry) appendSymbolLibraryTransform(html, symbolLibraryControl);
  html.push("\"");
}

function appendSymbolLibraryTransform(html: string[], symbolLibraryControl: HmiSymbolLibraryControl): void {
  const transforms: string[] = [];
  switch (getStaticValueOrDefault(symbolLibraryControl.flip, HmiSymbolLibraryFlip.None)) {
    case HmiSymbolLibraryFlip.Horizontal:
      transforms.push("scaleX(-1)");
      break;
    case HmiSymbolLibraryFlip.Vertical:
      transforms.push("scaleY(-1)");
      break;
    case HmiSymbolLibraryFlip.Both:
      transforms.push("scale(-1, -1)");
      break;
  }

  switch (getStaticValueOrDefault(symbolLibraryControl.rotation, HmiSymbolLibraryRotation.Angle0)) {
    case HmiSymbolLibraryRotation.Angle90:
      transforms.push("rotate(90deg)");
      break;
    case HmiSymbolLibraryRotation.Angle180:
      transforms.push("rotate(180deg)");
      break;
    case HmiSymbolLibraryRotation.Angle270:
      transforms.push("rotate(270deg)");
      break;
  }

  if (transforms.length > 0) {
    html.push(`transform: ${transforms.join(" ")};transform-origin: center;`);
  }
}

function appendInnerImage(html: string[], uri: string, grayscale = false, pressedOffset = 0, imageKey?: HmiColor, stretchMode?: number, naturalSize = false): void {
  if (!uri.trim()) {
    return;
  }

  html.push("<img");
  appendImageSource(html, uri, imageKey);
  html.push(naturalSize ? ' style="width: auto; height: auto; display: block;' : ' style="width: 100%; height: 100%; display: block;');
  // A converted metafile's SVG canvas can be much larger than its button.
  const limitVector = naturalSize && stretchMode == null && /^data:image\/svg\+xml[;,]/i.test(uri);
  if (limitVector) html.push(" max-width: 100%; max-height: 100%;");
  const fit = limitVector ? "contain" : stretchMode === 0 ? "none" : stretchMode === 2 ? "contain" : stretchMode === 3 ? "cover" : "fill";
  html.push(` object-fit: ${fit}; object-position: center;`);
  if (grayscale) {
    html.push(" filter: grayscale(1);");
  }
  if (pressedOffset > 0) html.push(' transform: translate(' + toCss(pressedOffset) + 'px, ' + toCss(pressedOffset) + 'px);');
  html.push("\">");
}

function appendSymbolImage(
  html: string[],
  symbolContainer: HmiSymbolContainer,
  image: HmiImageSource | undefined,
  uri: string,
): void {
  html.push("<img");
  appendAttribute(html, "src", uri);
  appendAttribute(html, "alt", image?.imageName ?? symbolContainer.name);
  appendAttribute(html, "data-hmi-image-id", image?.imageId);
  appendAttribute(html, "data-hmi-image-name", image?.imageName);
  html.push(" style=\"position: absolute; inset: 0; width: 100%; height: 100%; display: block;");
  html.push(getStaticValueOrDefault(symbolContainer.fixedAspectRatio, false) ? "object-fit: contain;" : "object-fit: fill;");
  html.push("\">");
}

function appendDynamicSvg(html: string[], dynamicSvg: HmiDynamicSvg, context: HmiHtmlConvertContext): void {
  html.push("<node-projects-svghmi");
  appendCommonAttributes(html, dynamicSvg, context);
  appendAttribute(
    html,
    "src",
    getStaticValue(dynamicSvg.image)?.uri,
  );
  for (const property of dynamicSvg.properties) {
    appendAttribute(html, toDynamicSvgAttributeName(property.name), formatDynamicSvgPropertyValue(getStaticValue(property.value)));
  }
  html.push("></node-projects-svghmi>");
}

function appendGauge(html: string[], gauge: HmiGauge, context: HmiHtmlConvertContext): void {
  html.push("<hmi-gauge");
  if (gauge.centeredDial) html.push(" data-centered-dial");
  appendCommonAttributes(html, gauge, context);
  appendStaticAttribute(html, "background-color", context.effectiveProperties.resolve(gauge, "BackgroundColor", gauge.backgroundColor));
  appendStaticAttribute(html, "value", gauge.value);
  appendStaticAttribute(html, "fill-level", gauge.fillLevel);
  appendBooleanAttribute(html, "show-fill-level", getStaticValueOrDefault(gauge.showFillLevel, true));
  appendStaticAttribute(html, "begin-value", gauge.beginValue);
  appendStaticAttribute(html, "end-value", gauge.endValue);
  appendStaticAttribute(html, "origin-value", gauge.originValue);
  if (gauge.needleWidth !== undefined || gauge.needleColor !== undefined) {
    appendBooleanAttribute(html, "show-needle", true);
    appendStaticAttribute(html, "needle-width", gauge.needleWidth);
    appendStaticAttribute(html, "needle-color", gauge.needleColor);
  }
  appendStaticAttribute(html, "division-count", gauge.divisionCount);
  appendStaticAttribute(html, "sub-division-count", gauge.subDivisionCount);
  appendBooleanAttribute(html, "major-ticks-only", getStaticValue(gauge.majorTicksOnly) ?? false);
  appendBooleanAttribute(html, "major-ticks-bold", getStaticValue(gauge.majorTicksBold) ?? false);
  appendStaticAttribute(html, "major-tick-length", gauge.majorTickLength);
  appendBooleanAttribute(html, "hide-scale", !(getStaticValue(gauge.showScale) ?? true));
  appendBooleanAttribute(html, "hide-tick-labels", !(getStaticValue(gauge.showTickLabels) ?? true));
  appendStaticAttribute(html, "tick-label-interval", gauge.tickLabelInterval);
  appendStaticAttribute(html, "tick-label-decimal-places", gauge.tickLabelDecimalPlaces);
  appendBooleanAttribute(html, "tick-label-exponential-format", getStaticValue(gauge.tickLabelExponentialFormat) ?? false);
  appendStaticAttribute(html, "bar-mode", gauge.barMode);
  appendStaticAttribute(html, "scale-mode", gauge.scaleMode);
  appendStaticAttribute(html, "orientation", gauge.orientation);
  appendBooleanAttribute(html, "show-value", getStaticValueOrDefault(gauge.currentValueVisible ?? gauge.showValue, true));
  appendStaticAttribute(html, "current-value-decimal-places", gauge.currentValueDecimalPlaces);
  appendStaticAttribute(html, "current-value-color", gauge.currentValueColor);
  appendAttribute(html, "current-value-font", formatFont(gauge.currentValueFont?.getForCulture(context.options.cultureLcid)));
  appendStaticAttribute(html, "value-position", gauge.valuePosition);
  appendStaticAttribute(html, "label-color", gauge.labelColor);
  appendStaticAttribute(html, "scale-background-color", gauge.scaleBackgroundColor);
  appendStaticAttribute(html, "scale-foreground-color", gauge.scaleForegroundColor);
  appendStaticAttribute(html, "tick-color", gauge.tickColor);
  appendAttribute(html, "label-font", formatFont(gauge.labelFont?.getForCulture(context.options.cultureLcid)));
  html.push("></hmi-gauge>");
}

function appendAlarmIndicator(
  html: string[],
  indicator: HmiAlarmIndicator,
  context: HmiHtmlConvertContext,
): void {
  const alarmState = getStaticValue(indicator.alarmState);
  const noAlarmState = getStaticValue(indicator.noAlarmState) ?? 0;
  const visualState = getStaticValue(indicator.visualState)
    ?? (alarmState !== undefined && alarmState !== noAlarmState ? HmiAlarmIndicatorState.CameIn : HmiAlarmIndicatorState.Normal);
  const numberOfAlarms = getStaticValue(indicator.numberOfAlarms);
  const text = getStaticValue(indicator.text);
  const isLocked = getStaticValue(indicator.isLocked) === true;
  const lockedText = getStaticValue(indicator.lockedText);
  const isActive = visualState !== HmiAlarmIndicatorState.Normal;
  const isFlashingRequired = getStaticValue(indicator.isFlashingRequired) === true;
  const content = isLocked && lockedText
    ? lockedText
    : numberOfAlarms !== undefined && numberOfAlarms > 0
      ? numberOfAlarms.toString()
      : text
        ? text
        : alarmState !== undefined && isActive ? "!" : "";

  let style = "display: flex; overflow: hidden;";
  const animations: string[] = [];
  if (indicator.verticalAlignment === undefined) style += "align-items: center;";
  if (indicator.horizontalAlignment === undefined) style += "justify-content: center;";
  const flashingColor = getStaticValue(indicator.flashingColor);
  if (isActive && flashingColor !== undefined) {
    if (isFlashingRequired) {
      const backgroundColor = getStaticValue(indicator.backgroundColor);
      const flashingRate = getStaticValue(indicator.flashingRate) ?? 1000;
      const duration = flashingRate > 0 ? flashingRate / 1000 : 1;
      style += `--hmi-background-color-off: ${backgroundColor === undefined ? "transparent" : colorToCss(backgroundColor)};`;
      style += `--hmi-background-color-on: ${colorToCss(flashingColor)};`;
      animations.push(`hmi-background-color-flash ${toCss(duration)}s steps(1, end) infinite`);
    } else {
      style += `box-shadow: inset 0 0 0 0.35em ${colorToCss(flashingColor)};`;
    }
  }
  const flashingForegroundColor = getStaticValue(indicator.flashingForegroundColor);
  if (isActive && flashingForegroundColor !== undefined) {
    if (getStaticValue(indicator.isForegroundFlashingRequired) === true) {
      const foregroundColor = getStaticValue(indicator.foregroundColor);
      const flashingRate = getStaticValue(indicator.flashingRate) ?? 1000;
      const duration = flashingRate > 0 ? flashingRate / 1000 : 1;
      style += `--hmi-foreground-color-off: ${foregroundColor === undefined ? "inherit" : colorToCss(foregroundColor)};`;
      style += `--hmi-foreground-color-on: ${colorToCss(flashingForegroundColor)};`;
      animations.push(`hmi-foreground-color-flash ${toCss(duration)}s steps(1, end) infinite`);
    } else {
      style += `color: ${colorToCss(flashingForegroundColor)};`;
    }
  }
  if (animations.length > 0) style += `animation: ${animations.join(", ")};`;
  const lockedForegroundColor = getStaticValue(indicator.lockedForegroundColor);
  if (isLocked && lockedForegroundColor !== undefined) style += `color: ${colorToCss(lockedForegroundColor)};`;
  const lockedBackgroundColor = getStaticValue(indicator.lockedBackgroundColor);
  if (isLocked && lockedBackgroundColor !== undefined) style += `background-color: ${colorToCss(lockedBackgroundColor)};`;

  html.push("<div");
  appendCommonAttributes(html, indicator, context, true, style);
  appendAttribute(html, "class", "hmi-alarm-indicator");
  appendAttribute(html, "role", "status");
  appendAttribute(html, "aria-label", "Alarm indicator");
  appendAttribute(html, "data-active", isActive ? "true" : "false");
  appendStaticValueAttribute(html, "data-visual-state", indicator.visualState);
  appendStaticValueAttribute(html, "data-group-relevant", indicator.isGroupRelevant);
  appendStaticValueAttribute(html, "data-significant-mask", indicator.significantMask);
  appendStaticValueAttribute(html, "data-event-acknowledgement-mask", indicator.eventAcknowledgementMask);
  appendStaticValueAttribute(html, "data-use-global-alarm-classes", indicator.useGlobalAlarmClasses);
  appendStaticValueAttribute(html, "data-use-global-settings", indicator.useGlobalSettings);
  appendStaticValueAttribute(html, "data-user-value-1", indicator.userValue1);
  appendStaticValueAttribute(html, "data-user-value-2", indicator.userValue2);
  appendStaticValueAttribute(html, "data-user-value-3", indicator.userValue3);
  appendStaticValueAttribute(html, "data-user-value-4", indicator.userValue4);
  appendStaticValueAttribute(html, "data-selected-message-class", indicator.selectedMessageClass);
  appendAttribute(html, "data-text-flashing-message-classes", indicator.messageClassAppearances
    .filter(x => getStaticValue(x.isTextFlashingRequired) === true)
    .sort((left, right) => left.index - right.index)
    .map(x => x.index)
    .join(","));
  appendAttribute(html, "data-background-flashing-message-classes", indicator.messageClassAppearances
    .filter(x => getStaticValue(x.isBackgroundFlashingRequired) === true)
    .sort((left, right) => left.index - right.index)
    .map(x => x.index)
    .join(","));
  appendStaticValueAttribute(html, "data-flashing-required", indicator.isFlashingRequired);
  appendStaticValueAttribute(html, "data-flashing-color", indicator.flashingColor);
  appendStaticValueAttribute(html, "data-foreground-flashing-required", indicator.isForegroundFlashingRequired);
  appendStaticValueAttribute(html, "data-flashing-foreground-color", indicator.flashingForegroundColor);
  appendStaticValueAttribute(html, "data-flashing-rate", indicator.flashingRate);
  appendStaticValueAttribute(html, "data-alarm-state", indicator.alarmState);
  appendStaticValueAttribute(html, "data-no-alarm-state", indicator.noAlarmState);
  appendStaticValueAttribute(html, "data-number-of-alarms", indicator.numberOfAlarms);
  appendStaticValueAttribute(html, "data-text", indicator.text);
  appendStaticValueAttribute(html, "data-equal-segment-widths", indicator.useEqualSegmentWidths);
  appendStaticValueAttribute(html, "data-locked", indicator.isLocked);
  appendStaticValueAttribute(html, "data-locked-text", indicator.lockedText);
  appendStaticValueAttribute(html, "data-locked-foreground-color", indicator.lockedForegroundColor);
  appendStaticValueAttribute(html, "data-locked-background-color", indicator.lockedBackgroundColor);
  if (indicator.segments.length > 0) appendAttribute(html, "data-segment-count", indicator.segments.length.toString());
  appendIntegerListAttribute(html, "data-show-acknowledged-alarm-classes", indicator.showAcknowledgedAlarmClasses);
  appendIntegerListAttribute(html, "data-show-pending-alarm-classes", indicator.showPendingAlarmClasses);
  html.push(">");
  if (indicator.segments.length > 0) {
    const grouped = !isLocked && alarmState !== undefined && indicator.messageClassAppearances.some(x => x.states)
      && indicator.segments.some(segment => getStaticValue(segment.messageClasses)?.length);
    const useEqualWidths = getStaticValue(indicator.useEqualSegmentWidths) === true;
    for (const segment of [...indicator.segments].sort((left, right) => left.index - right.index)) {
      const width = getStaticValue(segment.width) ?? 0;
      html.push("<span");
      appendAttribute(html, "class", "hmi-alarm-indicator-segment");
      appendAttribute(html, "data-segment-index", segment.index.toString());
      appendIntegerListAttribute(html, "data-message-classes", segment.messageClasses);
      html.push(" style=\"");
      if (width <= 0) html.push("display: none;");
      else if (useEqualWidths) html.push("flex: 1 1 0;");
      else html.push(`flex: 0 0 ${toCss(width)}px;`);
      let label = "";
      if (grouped && alarmState !== undefined) {
        if (width > 0) html.push("display:flex;align-items:center;justify-content:center;overflow:hidden;");
        const classes = getStaticValue(segment.messageClasses) ?? [];
        // Prefer pending alarms over acknowledged ones. Keep configured order within each state.
        let priority = 0;
        let css = "";
        for (const index of classes) {
          if (index < 1 || index > 16) continue;
          const bit = 1 << (16 - index);
          const active = ((alarmState >>> 16) & bit) !== 0;
          const pending = (alarmState & bit) === 0;
          const rank = pending ? (active ? 3 : 2) : active ? 1 : 0;
          if (rank <= priority) continue;
          const state = !active ? HmiAlarmIndicatorState.WentUnacknowledged
            : pending ? HmiAlarmIndicatorState.CameIn : HmiAlarmIndicatorState.CameInAcknowledged;
          const appearance = indicator.messageClassAppearances.find(x => x.index === index && x.states);
          const colors = appearance?.states?.[state];
          if (!colors || !appearance?.label) continue;
          priority = rank;
          label = appearance.label;
          css = "background-color:" + colorToCss(colors.background) + ";color:" + colorToCss(colors.foreground) + ";";
          const flashes: string[] = [];
          for (const [channel, on, off] of [
            ["foreground", colors.foreground, colors.alternateForeground],
            ["background", colors.background, colors.alternateBackground],
          ] as const) {
            if (!off) continue;
            css += `--hmi-${channel}-color-on:${colorToCss(on)};--hmi-${channel}-color-off:${colorToCss(off)};`;
            flashes.push(`hmi-${channel}-color-flash ${toCss(getStaticValue(indicator.flashingRate) || 1000)}ms steps(1,end) infinite`);
          }
          if (flashes.length) css += "animation:" + flashes.join(",") + ";";
        }
        html.push(css);
      }
      html.push("height: 100%; min-width: 0; border-right: 1px solid currentColor;\">", escapeHtml(label), "</span>");
    }
    if (grouped) {
      html.push("</div>");
      return;
    }
    const horizontalAlignment = getStaticValue(indicator.horizontalAlignment) ?? HmiHorizontalAlignment.Center;
    const verticalAlignment = getStaticValue(indicator.verticalAlignment) ?? HmiVerticalAlignment.Center;
    html.push("<span class=\"hmi-alarm-indicator-label\" style=\"position: absolute; inset: 0; display: flex; pointer-events: none; ");
    html.push(`justify-content: ${horizontalAlignmentToFlexCss(horizontalAlignment)}; `);
    html.push(`align-items: ${verticalAlignmentToCss(verticalAlignment)};\">`);
    html.push(escapeHtml(content), "</span>");
  } else {
    html.push(escapeHtml(content));
  }
  html.push("</div>");
}

function appendStaticValueAttribute<T>(html: string[], name: string, property: HmiProperty<T> | undefined): void {
  appendAttribute(html, name, formatAttributeValue(getStaticValue(property)));
}

function appendIntegerListAttribute(
  html: string[],
  name: string,
  property: HmiProperty<number[]> | undefined,
): void {
  const value = getStaticValue(property);
  if (value !== undefined) appendAttribute(html, name, value.join(","));
}

function formatTrendToolbarButtons(buttons: readonly HmiTrendControlBase["toolbarButtons"][number][], context: HmiHtmlConvertContext): string | undefined {
  if (buttons.length === 0) return undefined;
  return JSON.stringify(buttons.map(button => ({
    controlId: button.controlId,
    customActionId: button.customActionId,
    activation: button.activation,
    togglesValueRuler: button.togglesValueRuler ? true : undefined,
    togglesStatisticsRulers: button.togglesStatisticsRulers ? true : undefined,
    calculatesStatistics: button.calculatesStatistics ? true : undefined,
    exportsData: button.exportsData ? true : undefined,
    togglesDisplayUpdate: button.togglesDisplayUpdate ? true : undefined,
    togglesRelativeAxis: button.togglesRelativeAxis ? true : undefined,
    selectsTimeRange: button.selectsTimeRange ? true : undefined,
    opensProperties: button.opensProperties || undefined,
    selectsTrends: button.selectsTrends ? true : undefined,
    zoomCommand: button.zoomCommand,
    archiveNavigation: button.archiveNavigation,
    foregroundNavigation: button.foregroundNavigation,
    active: getStaticValue(button.active),
    sourceType:button.sourceType, visible:getStaticValue(button.visible), enabled:getStaticValue(button.enabled),
    order:getStaticValue(button.order), beginGroup:getStaticValue(button.beginGroup), tooltip:button.tooltip?.getText(context.options.cultureLcid),
  })));
}

function appendTrendCompanion(html: string[], companion: HmiTrendCompanion, context: HmiHtmlConvertContext): void {
  html.push("<hmi-trend-companion");
  appendCommonAttributes(html, companion, context);
  appendAttribute(html, "control-name", companion.name);
  appendAttribute(html, "source-control-id", companion.sourceControlId);
  appendAttribute(html, "source-control-name", getStaticValue(companion.sourceControlName));
  appendStaticBooleanValueAttribute(html, "auto-show", companion.autoShow);
  appendStaticBooleanValueAttribute(html, "auto-position", companion.autoPosition);
  appendStaticBooleanValueAttribute(html, "share-space-with-source-control", companion.shareSpaceWithSourceControl);
  if (context.options.includeInvisibleItems)
    appendBooleanAttribute(html, "data-companion-engineering-preview", true);
  else if (resolveStaticValue(companion.autoShow, context, tryConvertFaceplateBooleanValue) === true)
    appendBooleanAttribute(html, "data-companion-auto-hidden", true);
  appendAttribute(html, "mode", String(getStaticValue(companion.mode) ?? 0));
  appendStaticBooleanValueAttribute(html, "show-toolbar", companion.showToolbar);
  appendStaticBooleanValueAttribute(html, "show-toolbar-tooltips", companion.showToolbarTooltips);
  appendStaticAttribute(html, "toolbar-alignment", companion.toolbarAlignment);
  appendAttribute(html, "export-file-name", companion.exportFileName);
  appendAttribute(html, "export-format-name", companion.exportFormatName);
  appendStaticAttribute(html, "export-selection", companion.exportSelection);
  appendStaticBooleanValueAttribute(html, "export-show-dialog", companion.exportShowDialog);
  appendStaticBooleanValueAttribute(html, "export-file-name-changeable", companion.exportFileNameChangeable);
  appendStaticAttribute(html, "row-background-color", companion.rowBackgroundColor);
  appendStaticAttribute(html, "row-foreground-color", companion.rowForegroundColor);
  appendStaticBooleanValueAttribute(html, "use-alternating-row-colors", companion.useAlternatingRowColors);
  appendStaticBooleanValueAttribute(html, "use-source-foreground-colors", companion.useSourceForegroundColors);
  appendStaticBooleanValueAttribute(html, "use-source-background-colors", companion.useSourceBackgroundColors);
  appendStaticAttribute(html, "alternating-row-background-color", companion.alternatingRowBackgroundColor);
  appendStaticAttribute(html, "alternating-row-foreground-color", companion.alternatingRowForegroundColor);
  appendStaticAttribute(html, "header-background-color", companion.columnHeaderBackgroundColor);
  appendStaticAttribute(html, "header-foreground-color", companion.columnHeaderForegroundColor);
  appendStaticBooleanValueAttribute(html, "show-horizontal-grid-lines", companion.showHorizontalGridLines);
  appendStaticBooleanValueAttribute(html, "show-vertical-grid-lines", companion.showVerticalGridLines);
  appendStaticAttribute(html, "grid-line-width", companion.gridLineWidth);
  appendStaticAttribute(html, "grid-line-color", companion.gridLineColor);
  appendStaticAttribute(html, "header-grid-line-color", companion.columnHeaderGridLineColor);
  appendStaticAttribute(html, "selection-type", companion.selectionType);
  appendStaticAttribute(html, "selection-coloring", companion.selectionColoring);
  appendStaticBooleanValueAttribute(html, "use-system-selection-colors", companion.useSystemSelectionColors);
  appendStaticAttribute(html, "selected-cell-background-color", companion.selectedCellBackgroundColor);
  appendStaticAttribute(html, "selected-cell-foreground-color", companion.selectedCellForegroundColor);
  appendStaticAttribute(html, "selected-row-background-color", companion.selectedRowBackgroundColor);
  appendStaticAttribute(html, "selected-row-foreground-color", companion.selectedRowForegroundColor);
  appendStaticBooleanValueAttribute(html, "use-selected-header-colors", companion.useSelectedHeaderColors);
  appendStaticAttribute(html, "selected-header-background-color", companion.selectedHeaderBackgroundColor);
  appendStaticAttribute(html, "selected-header-foreground-color", companion.selectedHeaderForegroundColor);
  appendStaticAttribute(html, "selection-frame-mode", companion.selectionFrameMode);
  appendStaticAttribute(html, "selection-frame-width", companion.selectionFrameWidth);
  appendStaticAttribute(html, "selection-frame-color", companion.selectionFrameColor);
  appendStaticBooleanValueAttribute(html, "use-system-selection-frame-color", companion.useSystemSelectionFrameColor);
  appendStaticBooleanValueAttribute(html, "auto-complete-rows", companion.autoCompleteRows);
  appendStaticBooleanValueAttribute(html, "auto-complete-columns", companion.autoCompleteColumns);
  appendStaticBooleanValueAttribute(html, "show-row-labels", companion.showRowLabels);
  appendStaticAttribute(html, "row-label-alignment", companion.rowLabelAlignment);
  appendStaticBooleanValueAttribute(html, "show-column-headers", companion.showColumnHeaders);
  if (companion.matchColumnHeaderAlignmentToContent)
    appendAttribute(html, "column-header-alignment", "Content");
  else
    appendStaticAttribute(html, "column-header-alignment", companion.columnHeaderAlignment);
  appendStaticAttribute(html, "column-header-sort-trigger", companion.columnHeaderSortTrigger);
  appendStaticAttribute(html, "column-sort-sequence", companion.columnSortSequence);
  appendStaticBooleanValueAttribute(html, "show-sort-icon", companion.showSortIcon);
  appendStaticBooleanValueAttribute(html, "show-sort-index", companion.showSortIndex);
  appendStaticBooleanValueAttribute(html, "shorten-cell-contents", companion.shortenCellContents);
  appendStaticBooleanValueAttribute(html, "shorten-column-titles", companion.shortenColumnTitles);
  appendStaticAttribute(html, "cell-padding-top", companion.cellPaddingTop);
  appendStaticAttribute(html, "cell-padding-right", companion.cellPaddingRight);
  appendStaticAttribute(html, "cell-padding-bottom", companion.cellPaddingBottom);
  appendStaticAttribute(html, "cell-padding-left", companion.cellPaddingLeft);
  appendAttribute(html, "toolbar-buttons", formatTrendToolbarButtons(companion.toolbarButtons, context));
  appendAttribute(html, "columns", JSON.stringify(companion.columns.map(column => ({
    mode: column.mode, infoBlock: column.infoBlock, name: column.name, alignment: getStaticValue(column.alignment),
    sortDirection: column.sortDirection, sortIndex: column.sortIndex,
    header: column.headerText?.getText(context.options.cultureLcid), visible: getStaticValue(column.visible), width: getStaticValue(column.width),
    useSourceFormat: column.useSourceFormat, decimalPlaces: column.decimalPlaces,
    automaticDecimalPlaces: column.automaticDecimalPlaces, exponentialFormat: column.exponentialFormat,
    timeFormat: column.timeFormat, dateFormat: column.dateFormat, showDate: column.showDate, durationFormat: column.durationFormat,
  }))));
  html.push("></hmi-trend-companion>");
}

function appendDiagnostics(html: string[], control: HmiOcxControl, context: HmiHtmlConvertContext): boolean {
  const overview = control.processDiagnostics;
  const table = control.criteriaTable;
  if (!overview && !table) return false;
  html.push("<div");
  appendCommonAttributes(html, control, context, true, "overflow:hidden;display:flex;flex-direction:column;font:14px Arial,sans-serif;");
  if (overview) {
    const rgb = (color: number) => "rgb(" + [color & 255, (color >>> 8) & 255, (color >>> 16) & 255].join(",") + ")";
    const title = [overview.controller, overview.block, overview.member].filter(Boolean).join(".");
    appendAttribute(html, "title", title);
    html.push('><div style="font-weight:bold;line-height:22px;padding:0 6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;background:',
      rgb(overview.headerColor), ';color:', rgb(overview.headerTextColor), '">', escapeHtml(title), '</div>');
    for (const row of [overview.categories, overview.supervision]) {
      if (!row) continue;
      html.push('<div style="display:flex;flex:1;align-items:stretch;color:', rgb(overview.foreground),
        ';background:', rgb(overview.background), '">');
      if (row.label) html.push('<span style="width:42px;text-align:center;align-content:center">',
        escapeHtml(row.label.getDisplayText(context.options.cultureLcid) ?? ""), '</span>');
      for (const cell of row.cells) {
        const active = cell.signal ? getStaticValue(cell.signal) : cell.active;
        html.push('<span data-state="', active == null ? "unknown" : active ? "active" : "inactive",
          '" style="flex:1;text-align:center;align-content:center;border:1px solid #808080;background:',
          active ? rgb(cell.color) : "transparent", '">',
          escapeHtml(cell.text.getDisplayText(context.options.cultureLcid) ?? ""), '</span>');
      }
      html.push('</div>');
    }
  } else if (table) {
    appendAttribute(html, "data-source-control", table.source);
    html.push('><table style="width:100%;border-collapse:collapse"><thead><tr>');
    for (const name of table.columns) html.push('<th style="border:1px solid #999;padding:4px;background:#eee;color:#222;text-align:left">', escapeHtml(name), '</th>');
    html.push('</tr></thead><tbody>');
    for (const row of table.rows ?? []) {
      html.push('<tr>');
      for (let index = 0; index < table.columns.length; index++)
        html.push('<td style="border:1px solid #999;padding:4px;background:white;color:#222">', escapeHtml(row[index] ?? ""), '</td>');
      html.push('</tr>');
    }
    html.push('</tbody></table>');
  }
  html.push("</div>");
  return true;
}

function appendTrendControl(html: string[], trendControl: HmiTrendControlBase, context: HmiHtmlConvertContext): void {
  html.push("<hmi-trend-control");
  appendCommonAttributes(html, trendControl, context, true, createTrendControlStyle(trendControl, context));
  appendAttribute(html, "data-window-resizable", resolvePropertyPreview(trendControl.resizable));
  appendAttribute(html, "data-window-movable", resolvePropertyPreview(trendControl.movable));
  appendAttribute(html, "data-window-closeable", resolvePropertyPreview(trendControl.closeable));
  appendAttribute(html, "control-name", trendControl.name);
  const snapshot = context.options.trendSnapshot?.(trendControl);
  if (snapshot) appendAttribute(html, "runtime-data", JSON.stringify(snapshot));
  appendAttribute(html, "type-name", trendControl instanceof HmiFunctionTrendControl ? "Function trend control" : "Trend control");
  appendStaticAttribute(html, "chart-style", trendControl instanceof HmiFunctionTrendControl
    ? staticProperty(HmiTrendChartStyle.XYPlot) : trendControl.chartStyle);
  appendAttribute(html, "chart-title", trendControl.chartTitleText?.getText(context.options.cultureLcid) ?? trendControl.chartTitle, true);
  appendStaticAttribute(html, "window-background-color", trendControl.windowBackgroundColor);
  appendStaticBooleanValueAttribute(html, "display-chart-title", trendControl.displayChartTitle);
  appendStaticBooleanValueAttribute(html, "show-toolbar", trendControl.showToolbar);
  appendStaticBooleanValueAttribute(html, "show-toolbar-tooltips", trendControl.showToolbarTooltips);
  appendStaticAttribute(html, "toolbar-alignment", trendControl.toolbarAlignment);
  appendStaticBooleanValueAttribute(html, "use-toolbar-background-color", trendControl.useToolbarBackgroundColor);
  appendStaticAttribute(html, "toolbar-background-color", trendControl.toolbarBackgroundColor);
  appendStaticAttribute(html, "toolbar-button-size", trendControl.toolbarButtonSize);
  appendAttribute(html, "export-file-name", trendControl.exportFileName);
  appendAttribute(html, "export-format-name", trendControl.exportFormatName);
  appendStaticAttribute(html, "export-selection", trendControl.exportSelection);
  appendStaticBooleanValueAttribute(html, "export-show-dialog", trendControl.exportShowDialog);
  appendStaticBooleanValueAttribute(html, "export-file-name-changeable", trendControl.exportFileNameChangeable);
  appendAttribute(html, "toolbar-buttons", formatTrendToolbarButtons(trendControl.toolbarButtons, context));
  appendStaticBooleanValueAttribute(html, "show-status-bar", trendControl.showStatusBar);
  appendAttribute(html, "status-bar-text", trendControl.statusBarText?.getText(context.options.cultureLcid), true);
  appendStaticBooleanValueAttribute(html, "show-status-bar-tooltips", trendControl.showStatusBarTooltips);
  if (trendControl.statusBarPanels.length > 0) appendAttribute(html, "status-bar-panels", JSON.stringify(trendControl.statusBarPanels.map(panel => ({
    sourceType: panel.sourceType, visible: getStaticValue(panel.visible), order: getStaticValue(panel.order),
    text: panel.text?.getText(context.options.cultureLcid), tooltip: panel.tooltip?.getText(context.options.cultureLcid),
    width: Number.isFinite(getStaticValue(panel.width)) ? getStaticValue(panel.width) : undefined,
    autoSize: getStaticValue(panel.autoSize),
  }))));
  appendStaticBooleanValueAttribute(html, "use-status-bar-background-color", trendControl.useStatusBarBackgroundColor);
  appendStaticBooleanValueAttribute(html, "display-pen-icons", trendControl.displayPenIcons);
  appendStaticBooleanValueAttribute(html, "use-trend-name-as-label", trendControl.useTrendNameAsLabel);
  appendStaticBooleanValueAttribute(html, "display-value-bar", trendControl.displayValueBar);
  appendStaticBooleanValueAttribute(html, "use-graphic-value-bar", trendControl.useGraphicValueBar);
  appendStaticAttribute(html, "value-bar-color", trendControl.valueBarColor);
  appendStaticAttribute(html, "value-bar-width", trendControl.valueBarWidth);
  appendStaticBooleanValueAttribute(html, "show-value-bar-in-x-axis", trendControl.showValueBarInXAxis);
  appendStaticBooleanValueAttribute(html, "display-statistic-rulers", trendControl.displayStatisticRulers);
  appendStaticBooleanValueAttribute(html, "use-graphic-statistic-rulers", trendControl.useGraphicStatisticRulers);
  appendStaticAttribute(html, "statistic-ruler-color", trendControl.statisticRulerColor);
  appendStaticAttribute(html, "statistic-ruler-width", trendControl.statisticRulerWidth);
  appendStaticBooleanValueAttribute(html, "display-scroll-mechanism", trendControl.displayScrollMechanism);
  appendStaticAttribute(html, "scroll-bar-visibility", trendControl.scrollBarVisibility);
  appendStaticBooleanValueAttribute(html, "chart-live-mode", trendControl.chartLiveMode);
  appendStaticBooleanValueAttribute(html, "auto-scale", trendControl.autoScale);
  appendStaticBooleanValueAttribute(html, "x-axis-scale-visible", trendControl.xAxisScaleVisible);
  appendStaticAttribute(html, "x-axis-color", trendControl.xAxisColor);
  appendStaticBooleanValueAttribute(html, "x-axis-in-trend-color", trendControl.xAxisInTrendColor);
  appendStaticAttribute(html, "x-axis-alignment", trendControl.xAxisAlignment);
  appendAttribute(html, "x-axis-label", trendControl.xAxisLabelText?.getText(context.options.cultureLcid) ?? trendControl.xAxisLabel);
  appendStaticBooleanValueAttribute(html, "x-axis-date-visible", trendControl.xAxisDateVisible);
  appendStaticValueAttribute(html, "x-axis-date-format", trendControl.xAxisDateFormat);
  appendStaticBooleanValueAttribute(html, "x-axis-flipped", trendControl.xAxisFlipped);
  appendStaticBooleanValueAttribute(html, "x-axis-vertical", trendControl.xAxisVertical);
  appendStaticAttribute(html, "time-format", trendControl.timeFormat);
  appendStaticAttribute(html, "time-base", trendControl.timeBase);
  appendAttribute(html, "project-time-zone", trendControl.projectTimeZoneId);
  appendStaticBooleanValueAttribute(html, "display-milliseconds", trendControl.displayMilliseconds);
  appendStaticAttribute(html, "x-axis-time-span", trendControl.xAxisTimeSpan);
  appendAttribute(html, "x-axis-time-span-unit", trendControl.xAxisTimeSpanUnit);
  appendStaticBooleanValueAttribute(html, "x-axis-grid-visible", trendControl.xAxisGridVisible);
  appendStaticBooleanValueAttribute(html, "major-grid-visible", trendControl.majorGridVisible);
  appendStaticAttribute(html, "major-grid-color", trendControl.majorGridColor);
  appendStaticBooleanValueAttribute(html, "minor-grid-visible", trendControl.minorGridVisible);
  appendStaticAttribute(html, "minor-grid-color", trendControl.minorGridColor);
  appendStaticBooleanValueAttribute(html, "grid-in-trend-color", trendControl.gridInTrendColor);
  appendStaticBooleanValueAttribute(html, "foreground-trend-grid", trendControl.foregroundTrendGrid);
  appendStaticBooleanValueAttribute(html, "y-axis-scale-visible", trendControl.yAxisScaleVisible);
  appendStaticAttribute(html, "y-axis-color", trendControl.yAxisColor);
  appendStaticBooleanValueAttribute(html, "y-axis-in-trend-color", trendControl.yAxisInTrendColor);
  appendStaticAttribute(html, "y-axis-alignment", trendControl.yAxisAlignment);
  appendAttribute(html, "y-axis-label", trendControl.yAxisLabelText?.getText(context.options.cultureLcid) ?? trendControl.yAxisLabel);
  appendStaticBooleanValueAttribute(html, "y-axis-grid-visible", trendControl.yAxisGridVisible);
  appendStaticBooleanValueAttribute(html, "show-percentage-axis", trendControl.showPercentageAxis);
  appendStaticAttribute(html, "percentage-axis-color", trendControl.percentageAxisColor);
  appendStaticAttribute(html, "percentage-axis-alignment", trendControl.percentageAxisAlignment);
  appendStaticAttribute(html, "minimum-value", trendControl.minimumValue);
  appendStaticAttribute(html, "maximum-value", trendControl.maximumValue);
  appendStaticAttribute(html, "y-axis-decimal-places", trendControl.yAxisDecimalPlaces);
  appendAttribute(html, "pens", formatTrendPens(trendControl.pens, context.options.cultureLcid));
  appendAttribute(html, "value-axes", formatTrendValueAxes(trendControl.valueAxes, context.options.cultureLcid));
  appendAttribute(html, "x-value-axes", formatTrendXValueAxes(trendControl.xValueAxes));
  if (trendControl instanceof HmiFunctionTrendControl) {
    const series = context.options.functionTrendSeries?.(trendControl);
    if (series) appendAttribute(html, "xy-runtime-data", JSON.stringify(series.map(trend => ({
      number: trend.number, points: trend.points.map(point => ({ x: point.x, y: point.y, quality: point.quality ?? null, breakBefore: point.breakBefore })),
    }))));
  }
  appendAttribute(html, "trend-windows", formatTrendWindows(trendControl.trendWindows));
  appendStaticBooleanValueAttribute(html, "connect-trend-windows", trendControl.connectTrendWindows);
  appendStaticAttribute(html, "trend-window-divider-width", trendControl.trendWindowDividerWidth);
  appendStaticAttribute(html, "trend-window-divider-color", trendControl.trendWindowDividerColor);
  if (trendControl.reverseTrendWindowOrder)
    appendAttribute(html, "reverse-trend-window-order", "true");
  appendAttribute(html, "time-axes", formatTrendTimeAxes(trendControl.timeAxes, context.options.cultureLcid));
  appendAttribute(html, "data-table-header-background-color", resolvePropertyPreview(trendControl.headerBackgroundColor));
  appendAttribute(html, "data-table-header-foreground-color", resolvePropertyPreview(trendControl.headerForegroundColor));
  appendAttribute(html, "data-table-header-border-color", resolvePropertyPreview(trendControl.headerBorderColor));
  appendAttribute(html, "data-table-header-border-width", resolvePropertyPreview(trendControl.headerBorderWidth));
  appendAttribute(html, "data-table-background-color", resolvePropertyPreview(trendControl.contentBackgroundColor));
  appendAttribute(html, "data-table-foreground-color", resolvePropertyPreview(trendControl.contentForegroundColor));
  appendAttribute(html, "data-table-grid-lines-visible", resolvePropertyPreview(trendControl.showTableGridLines));
  appendAttribute(html, "data-table-grid-line-color", resolvePropertyPreview(trendControl.tableGridLineColor));
  appendAttribute(html, "data-table-alternating-row-background-color", resolvePropertyPreview(trendControl.alternatingRowBackgroundColor));
  html.push("></hmi-trend-control>");
}

function createControlWindowStyle(window: HmiWindowBase, baseStyle: string): string {
  return getStaticValue(window.resizable) === true ? `${baseStyle}resize: both;` : baseStyle;
}

function createAlarmControlStyle(alarmControl: HmiAlarmControl, context: HmiHtmlConvertContext, set: HmiAlarmColumnSet | undefined): string {
  const horizontalOverflow = scrollBarOverflow(set?.horizontalScrollBarVisibility, scrollBarOverflow(
    alarmControl.horizontalScrollBarVisibility, getStaticValue(alarmControl.showHorizontalScrollbar) === true ? "auto" : "hidden"));
  const verticalOverflow = scrollBarOverflow(set?.verticalScrollBarVisibility, scrollBarOverflow(
    alarmControl.verticalScrollBarVisibility, getStaticValue(alarmControl.showVerticalScrollbar) === true ? "auto" : "hidden"));
  let style = createControlWindowStyle(
    alarmControl,
    `display: flex; flex-direction: column;overflow-x: ${horizontalOverflow};overflow-y: ${verticalOverflow};`,
  );
  const gridLineColor = getStaticValue(alarmControl.gridLineColor);
  if (gridLineColor !== undefined)
    style += `--hmi-grid-line-color: ${colorToCss(gridLineColor)};`;
  const parts = [style];
  if (alarmControl.contentFont !== undefined)
    appendFont(parts, alarmControl.contentFont.getForCulture(context.options.cultureLcid));
  return parts.join("");

  function scrollBarOverflow(property: HmiProperty<number> | undefined, fallback: string): string {
    switch (getStaticValue(property)) { case 0: return "auto"; case 1: return "scroll"; case 2: return "hidden"; default: return fallback; }
  }
}

function appendAlarmSortingHeading(html: string[], column: HmiAlarmColumn, context: HmiHtmlConvertContext,
  heading: string, showIcon: boolean, showIndex: boolean, allowResize: boolean, canToggleAutoScroll: boolean, autoScroll: boolean): void {
  const mode = resolveStaticValue(column.sortMode, context, tryConvertFaceplateDoubleValue);
  const index = resolveStaticValue(column.sortIndex, context, tryConvertFaceplateDoubleValue);
  if ((mode !== 1 && mode !== 2) || index === undefined || index <= 0) {
    appendGridHeaderText(html, heading, column.headerTextTrimming);
    return;
  }

  const priority = index.toString();
  const direction = mode === 1 ? "Ascending" : "Descending";
  html.push('<span style="display: flex; align-items: center; gap: 0.25em;');
  if (allowResize) html.push("padding-inline-end: 7px;");
  html.push('"><span style="flex: 1 1 auto; min-width: 0; overflow: hidden;">');
  appendGridHeaderText(html, heading, column.headerTextTrimming);
  html.push('</span><span class="hmi-alarm-sort-indicator" role="img" style="flex: none; white-space: nowrap;"');
  const label = `Configured sort: ${direction}`;
  const indexVisible = showIndex && !autoScroll;
  appendAttribute(html, "aria-label", indexVisible ? `${label}, priority ${priority}` : label);
  if (showIndex && canToggleAutoScroll) {
    appendAttribute(html, "data-alarm-sort-label", label);
    appendAttribute(html, "data-alarm-sort-has-icon", String(showIcon));
    if (!showIcon && autoScroll) html.push(" hidden");
  }
  html.push(">");
  if (showIcon) html.push(mode === 1 ? "▲" : "▼");
  if (showIndex && canToggleAutoScroll) {
    html.push('<span data-alarm-sort-priority=""');
    if (autoScroll) html.push(" hidden");
    html.push(">", priority, "</span>");
  } else if (indexVisible) html.push(priority);
  html.push("</span></span>");
}

function appendAlarmViewSettings(html: string[], set: HmiAlarmColumnSet | undefined, context: HmiHtmlConvertContext): void {
  if (set === undefined) return;
  appendAttribute(html, "data-column-set-name", set.name, true);
  appendAttribute(html, "data-view-allow-sort", resolvePropertyPreview(set.allowSort));
  appendAttribute(html, "data-view-allow-filter", resolvePropertyPreview(set.allowFilter));
  appendAttribute(html, "data-view-allow-column-reorder", resolvePropertyPreview(set.allowColumnReorder));
  appendAttribute(html, "data-view-allow-column-resize", resolvePropertyPreview(set.allowColumnResize));
  appendAttribute(html, "data-view-background-color", resolvePropertyPreview(set.backgroundColor));
  appendAttribute(html, "data-view-foreground-color", resolvePropertyPreview(set.foregroundColor));
  appendAttribute(html, "data-view-header-background-color", resolvePropertyPreview(set.headerBackgroundColor));
  appendAttribute(html, "data-view-header-foreground-color", resolvePropertyPreview(set.headerForegroundColor));
  appendAttribute(html, "data-view-header-border-color", resolvePropertyPreview(set.headerBorderColor));
  appendAttribute(html, "data-view-grid-line-color", resolvePropertyPreview(set.gridLineColor));
  appendAttribute(html, "data-view-grid-line-width", resolvePropertyPreview(set.gridLineWidth));
  appendAttribute(html, "data-view-grid-line-visibility", resolvePropertyPreview(set.gridLineVisibility));
  appendAttribute(html, "data-view-cell-padding-left", resolvePropertyPreview(set.cellPaddingLeft));
  appendAttribute(html, "data-view-cell-padding-top", resolvePropertyPreview(set.cellPaddingTop));
  appendAttribute(html, "data-view-cell-padding-right", resolvePropertyPreview(set.cellPaddingRight));
  appendAttribute(html, "data-view-cell-padding-bottom", resolvePropertyPreview(set.cellPaddingBottom));
  appendAttribute(html, "data-view-row-height", resolvePropertyPreview(set.rowHeight));
  appendAttribute(html, "data-view-horizontal-scrollbar-visibility", resolvePropertyPreview(set.horizontalScrollBarVisibility));
  appendAttribute(html, "data-view-vertical-scrollbar-visibility", resolvePropertyPreview(set.verticalScrollBarVisibility));
  appendAttribute(html, "data-view-grid-selection-mode", resolvePropertyPreview(set.gridSelectionMode));
  appendAttribute(html, "data-view-select-full-row", resolvePropertyPreview(set.selectFullRow));
  appendAttribute(html, "data-view-coloring-mode", resolvePropertyPreview(set.coloringMode));
  appendAttribute(html, "data-view-column-header-type", resolvePropertyPreview(set.columnHeaderType));
  appendAttribute(html, "data-view-row-header-type", resolvePropertyPreview(set.rowHeaderType));
  appendAttribute(html, "data-view-alternate-background-color", resolvePropertyPreview(set.alternateBackgroundColor));
  appendAttribute(html, "data-view-alternate-foreground-color", resolvePropertyPreview(set.alternateForegroundColor));
  appendAttribute(html, "data-view-selection-background-color", resolvePropertyPreview(set.selectionBackgroundColor));
  appendAttribute(html, "data-view-selection-foreground-color", resolvePropertyPreview(set.selectionForegroundColor));
  appendAttribute(html, "data-view-selection-border-color", resolvePropertyPreview(set.selectionBorderColor));
  appendAttribute(html, "data-view-header-selection-background-color", resolvePropertyPreview(set.headerSelectionBackgroundColor));
  appendAttribute(html, "data-view-header-selection-foreground-color", resolvePropertyPreview(set.headerSelectionForegroundColor));
  appendAttribute(html, "data-view-selection-border-width", resolvePropertyPreview(set.selectionBorderWidth));
  for (const [role, font] of [["content", set.contentFont], ["header", set.headerFont]] as const) {
    if (font === undefined) continue;
    const style: string[] = [];
    appendFont(style, font.getForCulture(context.options.cultureLcid), false);
    appendAttribute(html, `data-view-${role}-font-style`, style.join(""), true);
  }
}

function appendAlarmMessageBlocks(html: string[], control: HmiAlarmControl, context: HmiHtmlConvertContext): void {
  if (control.messageBlocks.length === 0) return;
  html.push('<details class="hmi-alarm-message-blocks" style="flex: 0 0 auto;"><summary>Configured message blocks</summary><table><thead><tr><th>Name</th><th>Caption</th><th>Date format</th><th>Time format</th></tr></thead><tbody>');
  for (const block of control.messageBlocks) {
    html.push('<tr');
    appendAttribute(html, "data-message-block-name", block.name, true);
    appendAttribute(html, "data-alignment", resolvePropertyPreview(block.alignment));
    appendAttribute(html, "data-decimal-places", resolvePropertyPreview(block.decimalPlaces));
    appendAttribute(html, "data-leading-zeros", resolvePropertyPreview(block.leadingZeros));
    appendAttribute(html, "data-automatic-decimal-places", resolvePropertyPreview(block.automaticDecimalPlaces));
    appendAttribute(html, "data-exponential-format", resolvePropertyPreview(block.exponentialFormat));
    appendAttribute(html, "data-show-date", resolvePropertyPreview(block.showDate));
    html.push('><td>',escapeHtml(block.name ?? ''),'</td><td>',escapeHtml(block.caption?.getText(context.options.cultureLcid) ?? ''),'</td><td>',escapeHtml(block.dateFormat ?? ''),'</td><td>',escapeHtml(block.timeFormat ?? ''),'</td></tr>');
  }
  html.push('</tbody></table></details>');
}

function createAlarmHeaderStyle(alarmControl: HmiAlarmControl, context: HmiHtmlConvertContext): string {
  const parts = ["min-height: 2em; flex: 0 0 auto; display: flex; align-items: center; border-bottom: 1px solid currentColor; padding: 2px 4px; font-weight: bold;"];
  appendColorStyle(parts, "background-color", alarmControl.headerBackgroundColor);
  appendColorStyle(parts, "color", alarmControl.headerForegroundColor);
  appendColorStyle(parts, "border-bottom-color", alarmControl.headerBorderColor);
  if (alarmControl.headerFont !== undefined)
    appendFont(parts, alarmControl.headerFont.getForCulture(context.options.cultureLcid));
  return parts.join("");
}

function createAlarmTableStyle(alarmControl: HmiAlarmControl, set: HmiAlarmColumnSet | undefined, context: HmiHtmlConvertContext): string {
  const parts = ["width: 100%; border-collapse: collapse; table-layout: fixed;"];
  appendColorStyle(parts, "background-color", set?.backgroundColor ?? alarmControl.tableBackgroundColor);
  appendColorStyle(parts, "color", set?.foregroundColor ?? alarmControl.tableForegroundColor);
  if (set?.contentFont !== undefined) appendFont(parts, set.contentFont.getForCulture(context.options.cultureLcid));
  const alternatingBackground = getStaticValue(set?.alternateBackgroundColor ?? alarmControl.alternatingRowBackgroundColor);
  if (alternatingBackground !== undefined)
    parts.push(`--hmi-alarm-alternating-row-background: ${colorToCss(alternatingBackground)};`);
  const alternatingForeground = getStaticValue(set?.alternateForegroundColor ?? alarmControl.alternatingRowForegroundColor);
  if (alternatingForeground !== undefined)
    parts.push(`--hmi-alarm-alternating-row-foreground: ${colorToCss(alternatingForeground)};`);
  return parts.join("");
}

function createAlarmGridCellStyle(alarmControl: HmiAlarmControl, set: HmiAlarmColumnSet | undefined): string {
  let horizontal = getStaticValue(alarmControl.showHorizontalGridLines) !== false;
  let vertical = getStaticValue(alarmControl.showVerticalGridLines) !== false;
  let width = Math.max(0, getStaticValue(alarmControl.gridLineWidth) ?? 1);
  const mode = getStaticValue(set?.gridLineVisibility);
  if (mode === 0) { horizontal = false; vertical = false; }
  else if (mode === 1) { horizontal = false; vertical = true; }
  else if (mode === 2) { horizontal = true; vertical = false; }
  const configuredWidth = getStaticValue(set?.gridLineWidth);
  if (configuredWidth !== undefined && Number.isFinite(configuredWidth) && configuredWidth >= 0) width = configuredWidth;
  const parts = [`border-style: solid; border-color: var(--hmi-grid-line-color, currentColor); border-width: ${horizontal ? toCss(width) : "0"}px ${vertical ? toCss(width) : "0"}px;`];
  appendColorStyle(parts, "border-color", set?.gridLineColor);
  for (const [side, property] of [
    ["top", set?.cellPaddingTop ?? alarmControl.cellPaddingTop], ["right", set?.cellPaddingRight ?? alarmControl.cellPaddingRight],
    ["bottom", set?.cellPaddingBottom ?? alarmControl.cellPaddingBottom], ["left", set?.cellPaddingLeft ?? alarmControl.cellPaddingLeft],
  ] as const) {
    const value = getStaticValue(property);
    if (value !== undefined && Number.isFinite(value) && value >= 0) parts.push(`padding-${side}: ${toCss(value)}px;`);
  }
  return parts.join("");
}

function appendAlarmSelectionRectangleStyle(parts: string[], alarmControl: HmiAlarmControl): void {
  if ((getStaticValue(alarmControl.selectionRectangleMode) ?? 0) === 0)
    return;

  const width = Math.max(0, getStaticValue(alarmControl.selectionRectangleWidth) ?? 1);
  let color = "currentColor";
  if (getStaticValue(alarmControl.useAutomaticSelectionRectangleColor) !== true) {
    const configuredColor = getStaticValue(alarmControl.selectionRectangleColor);
    if (configuredColor !== undefined)
      color = colorToCss(configuredColor);
  }
  parts.push(`outline: ${toCss(width)}px solid ${color};outline-offset: -${toCss(width)}px;`);
}

function createAlarmShorteningStyle(property: HmiProperty<boolean> | undefined): string {
  const value = getStaticValue(property);
  if (value === undefined) return "";
  return value ? "overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" : "overflow: hidden; text-overflow: clip;";
}

function createAlarmHeaderShadingStyle(alarmControl: HmiAlarmControl, context: HmiHtmlConvertContext): string {
  if (resolveStaticValue(alarmControl.useTableHeaderShading, context, tryConvertFaceplateBooleanValue) !== true) return "";

  const shadows: string[] = [];
  const light = resolveStaticValue(alarmControl.tableHeaderLightShadowColor, context, tryConvertFaceplateColorValue);
  if (light !== undefined) shadows.push(`inset 1px 1px 0 ${colorToCss(light)}`);
  const dark = resolveStaticValue(alarmControl.tableHeaderDarkShadowColor, context, tryConvertFaceplateColorValue);
  if (dark !== undefined) shadows.push(`inset -1px -1px 0 ${colorToCss(dark)}`);
  return shadows.length > 0 ? `box-shadow: ${shadows.join(", ")};` : "";
}

function createAlarmTableHeaderCellStyle(alarmControl: HmiAlarmControl, gridCellStyle: string, context: HmiHtmlConvertContext, set: HmiAlarmColumnSet | undefined): string {
  const parts = [gridCellStyle, createAlarmShorteningStyle(alarmControl.shortenColumnTitles)];
  appendColorStyle(parts, "background-color", set?.headerBackgroundColor ?? alarmControl.tableHeaderBackgroundColor);
  appendColorStyle(parts, "color", set?.headerForegroundColor ?? alarmControl.tableHeaderForegroundColor);
  const horizontalAlignment = getStaticValue(alarmControl.tableHeaderHorizontalAlignment);
  if (horizontalAlignment !== undefined)
    parts.push(`text-align: ${horizontalAlignmentToCss(horizontalAlignment)};`);
  appendColorStyle(parts, "border-color", set?.headerBorderColor ?? alarmControl.tableHeaderBorderColor);
  const borderWidth = getStaticValue(alarmControl.tableHeaderBorderWidth);
  if (borderWidth !== undefined) parts.push(`border-width: ${toCss(Math.max(0, borderWidth))}px;`);
  const height = getStaticValue(set?.rowHeight);
  if (height !== undefined && height > 0) parts.push(`height: ${toCss(height)}px;`);
  const font = set?.headerFont ?? alarmControl.headerFont;
  if (font !== undefined) {
    const localized = font.getForCulture(context.options.cultureLcid);
    appendFont(parts, localized);
    if (getStaticValue(localized.bold) === false && !(getStaticValue(localized.weight)! > 0)) parts.push('font-weight: normal;');
  }
  return parts.join("");
}

function createTrendControlStyle(trendControl: HmiTrendControlBase, context: HmiHtmlConvertContext): string {
  const parts = [createControlWindowStyle(trendControl, "overflow: hidden;")];
  appendFontVariables(parts, "content", trendControl.contentFont?.getForCulture(context.options.cultureLcid));
  appendFontVariables(parts, "header", trendControl.headerFont?.getForCulture(context.options.cultureLcid));
  appendFontVariables(parts, "toolbar", trendControl.toolbarFont?.getForCulture(context.options.cultureLcid));
  appendColorStyle(parts, "--hmi-trend-toolbar-foreground", trendControl.toolbarForegroundColor);
  appendFontVariables(parts, "status", trendControl.statusBarFont?.getForCulture(context.options.cultureLcid));
  const toolbarBackground = getStaticValue(trendControl.toolbarBackgroundColor);
  if (toolbarBackground !== undefined && getStaticValue(trendControl.useToolbarBackgroundColor) !== false)
    parts.push(`--hmi-trend-toolbar-background: ${colorToCss(toolbarBackground)};`);
  const configuredToolbarButtonSize = getStaticValue(trendControl.toolbarButtonSize);
  if (configuredToolbarButtonSize !== undefined) {
    const toolbarButtonSize = Math.max(1, configuredToolbarButtonSize === 0 ? 28 : configuredToolbarButtonSize);
    parts.push(`--hmi-trend-toolbar-button-size: ${toCss(toolbarButtonSize)}px;`);
  }
  const statusBackground = getStaticValue(trendControl.statusBarBackgroundColor);
  if (statusBackground !== undefined && getStaticValue(trendControl.useStatusBarBackgroundColor) !== false)
    parts.push(`--hmi-trend-status-background: ${colorToCss(statusBackground)};`);
  const statusForeground = getStaticValue(trendControl.statusBarForegroundColor);
  if (statusForeground !== undefined)
    parts.push(`--hmi-trend-status-foreground: ${colorToCss(statusForeground)};`);
  const percentageColor = getStaticValue(trendControl.percentageAxisColor);
  if (percentageColor !== undefined)
    parts.push(`--hmi-trend-percentage-axis-color: ${colorToCss(percentageColor)};`);
  const valueBarColor = getStaticValue(trendControl.valueBarColor);
  if (valueBarColor !== undefined)
    parts.push(`--hmi-trend-value-bar-color: ${colorToCss(valueBarColor)};`);
  const valueBarWidth = getStaticValue(trendControl.valueBarWidth);
  if (valueBarWidth !== undefined)
    parts.push(`--hmi-trend-value-bar-width: ${toCss(Math.max(0, valueBarWidth))}px;`);
  const majorGridColor = getStaticValue(trendControl.majorGridColor);
  if (majorGridColor !== undefined)
    parts.push(`--hmi-trend-major-grid-color: ${colorToCss(majorGridColor)};`);
  const minorGridColor = getStaticValue(trendControl.minorGridColor);
  if (minorGridColor !== undefined)
    parts.push(`--hmi-trend-minor-grid-color: ${colorToCss(minorGridColor)};`);
  const xAxisColor = getStaticValue(trendControl.xAxisColor);
  if (xAxisColor !== undefined)
    parts.push(`--hmi-trend-x-axis-color: ${colorToCss(xAxisColor)};`);
  const yAxisColor = getStaticValue(trendControl.yAxisColor);
  if (yAxisColor !== undefined)
    parts.push(`--hmi-trend-y-axis-color: ${colorToCss(yAxisColor)};`);
  return parts.join("");
}

function appendFontVariables(html: string[], role: string, font: HmiFont | undefined): void {
  if (font === undefined) return;
  const prefix = `--hmi-trend-${role}-`;
  const name = getStaticValue(font.name);
  const size = getStaticValue(font.size);
  const weight = getStaticValue(font.weight);
  if (name?.trim()) html.push(`${prefix}font-family: ${escapeHtml(name)};`);
  if (size !== undefined) html.push(`${prefix}font-size: ${toCss(size)}px;`);
  if (weight !== undefined && weight > 0) html.push(`${prefix}font-weight: ${weight};`);
  else if (getStaticValueOrDefault(font.bold, false)) html.push(`${prefix}font-weight: bold;`);
  if (getStaticValueOrDefault(font.italic, false)) html.push(`${prefix}font-style: italic;`);
  const decorations = [];
  if (getStaticValueOrDefault(font.underline, false)) decorations.push("underline");
  if (getStaticValueOrDefault(font.strikethrough, false)) decorations.push("line-through");
  if (role === "toolbar") {
    if (getStaticValue(font.italic) === false) html.push(`${prefix}font-style: normal;`);
    if (getStaticValue(font.bold) === false && (weight ?? 0) <= 0) html.push(`${prefix}font-weight: normal;`);
    if (getStaticValue(font.underline) === false && getStaticValue(font.strikethrough) === false) html.push(`${prefix}text-decoration: none;`);
  }
  if (decorations.length > 0) html.push(`${prefix}text-decoration: ${decorations.join(" ")};`);
}

function appendStaticBooleanValueAttribute(
  html: string[],
  name: string,
  property: HmiProperty<boolean> | undefined,
): void {
  const value = getStaticValue(property);
  if (value !== undefined) appendAttribute(html, name, value ? "true" : "false");
}

function formatTrendTimeAxes(axes: readonly HmiTrendTimeAxis[], cultureLcid?: number): string | undefined {
  if (!axes.length) return undefined;
  return JSON.stringify(axes.map(axis => {
    const result: Record<string, string | number | boolean> = {};
    if (axis.name !== undefined) result.name = axis.name;
    if (axis.trendWindowName !== undefined) result.trendWindowName = axis.trendWindowName;
    const label = axis.labelText?.getText(cultureLcid) ?? axis.label;
    if (label !== undefined) result.label = label;
    if (axis.timeSpanUnit !== undefined) result.timeSpanUnit = axis.timeSpanUnit;
    for (const key of ["visible", "showDate", "inTrendColor", "displayMilliseconds", "refreshEnabled"] as const) {
      const value = getStaticValue(axis[key]);
      if (value !== undefined) result[key] = value;
    }
    for (const key of ["dateFormat", "alignment", "timeFormat", "timeFormatPattern", "rangeType", "startTime", "endTime"] as const) {
      const value = getStaticValue(axis[key]);
      if (value !== undefined) result[key] = value;
    }
    const color = getStaticValue(axis.color);
    if (color !== undefined) result.color = colorToCss(color);
    for (const key of ["timeRangeBaseCode", "timeRangeFactor", "timeRangeBaseMilliseconds"] as const) {
      const value = getStaticValue(axis[key]);
      if (typeof value === "number" && Number.isFinite(value)) result[key] = value;
    }
    const timeSpan = getStaticValue(axis.timeSpan);
    if (timeSpan !== undefined) result.timeSpan = timeSpan;
    const measurementPoints = getStaticValue(axis.measurementPoints);
    if (measurementPoints !== undefined) result.measurementPoints = measurementPoints;
    return result;
  }));
}

function formatTrendXValueAxes(axes: readonly HmiTrendXValueAxis[]): string | undefined {
  if (!axes.length) return undefined;
  return JSON.stringify(axes.map(axis => {
    const result: Record<string, string | number | boolean> = {};
    for (const key of ["name", "trendWindowName", "label"] as const) {
      if (axis[key] !== undefined) result[key] = axis[key];
    }
    for (const key of ["visible", "autoRange", "exponentialFormat"] as const) {
      const value = getStaticValue(axis[key]);
      if (value !== undefined) result[key] = value;
    }
    for (const [key, property] of [["minimum", axis.minimumValue], ["maximum", axis.maximumValue],
      ["divisionCount", axis.divisionCount], ["decimalPlaces", getStaticValue(axis.autoDecimalPlaces) === true ? undefined : axis.decimalPlaces],
      ["scaleType", axis.scaleType]] as const) {
      const value = getStaticValue(property);
      if (value !== undefined && Number.isFinite(value)) result[key] = value;
    }
    const color = getStaticValue(axis.color);
    if (color !== undefined) result.color = colorToCss(color);
    const alignment = getStaticValue(axis.alignment);
    if (alignment !== undefined) result.alignment = HmiVerticalAlignment[alignment];
    return result;
  }));
}

function formatTrendWindows(windows: readonly HmiTrendWindow[]): string | undefined {
  if (!windows.length) return undefined;
  return JSON.stringify(windows.map(window => {
    const result: Record<string, string | number | boolean> = {};
    if (window.name !== undefined) result.name = window.name;
    for (const key of ["visible", "xAxisGridVisible", "yAxisGridVisible", "majorGridVisible", "minorGridVisible", "gridInTrendColor", "foregroundTrendGrid", "useGraphicValueBar", "useGraphicStatisticRulers"] as const) {
      const value = getStaticValue(window[key]);
      if (value !== undefined) result[key] = value;
    }
    for (const key of ["spacePortion", "sizeFactor", "valueBarWidth", "statisticRulerWidth", "rulerLayer"] as const) {
      const value = getStaticValue(window[key]);
      if (value !== undefined) result[key] = value;
    }
    for (const key of ["backgroundColor", "majorGridColor", "minorGridColor", "valueBarColor", "statisticRulerColor"] as const) {
      const value = getStaticValue(window[key]);
      if (value !== undefined) result[key] = colorToCss(value);
    }
    return result;
  }));
}

// Use the same axis wire fields as legacy per-pen configurations.
function formatTrendValueAxes(axes: readonly HmiTrendValueAxis[], cultureLcid?: number): string | undefined {
  return formatTrendPens(axes.map((axis, index) => {
    const pen = new HmiTrendPen();
    pen.number = index + 1;
    if (axis.name !== undefined) pen.valueAxisName = axis.name;
    const label = axis.labelText?.getText(cultureLcid) ?? axis.label;
    if (label !== undefined) pen.valueAxisLabel = label;
    if (axis.trendWindowName !== undefined) pen.trendWindowName = axis.trendWindowName;
    if (axis.minimumValue !== undefined) pen.minimumValue = axis.minimumValue;
    if (axis.maximumValue !== undefined) pen.maximumValue = axis.maximumValue;
    if (axis.decimalPlaces !== undefined) pen.decimalPlaces = axis.decimalPlaces;
    if (axis.divisionCount !== undefined) pen.valueAxisDivisionCount = axis.divisionCount;
    if (axis.autoScale !== undefined) pen.valueAxisAutoScale = axis.autoScale;
    if (axis.scaleType !== undefined) pen.axisScaleType = axis.scaleType;
    if (axis.exponentialFormat !== undefined) pen.exponentialFormat = axis.exponentialFormat;
    if (axis.autoDecimalPlaces !== undefined) pen.autoDecimalPlaces = axis.autoDecimalPlaces;
    if (axis.visible !== undefined) pen.valueAxisVisible = axis.visible;
    if (axis.color !== undefined) pen.valueAxisColor = axis.color;
    if (axis.inTrendColor !== undefined) pen.valueAxisInTrendColor = axis.inTrendColor;
    if (axis.alignment !== undefined) pen.valueAxisAlignment = axis.alignment;
    return pen;
  }));
}

function formatTrendPens(pens: readonly HmiTrendPen[], cultureLcid?: number): string | undefined {
  if (pens.length === 0) return undefined;
  return JSON.stringify(pens.map(pen => {
    const result: Record<string, string | number | boolean> = { number: pen.number };
    if (pen.name !== undefined) result.name = pen.name;
    const label = pen.labelText?.getText(cultureLcid) ?? pen.label;
    if (label !== undefined) result.label = label;
    if (pen.trendWindowName !== undefined) result.trendWindowName = pen.trendWindowName;
    if (pen.timeAxisName !== undefined) result.timeAxisName = pen.timeAxisName;
    if (pen.xValueAxisName !== undefined) result.xValueAxisName = pen.xValueAxisName;
    if (pen.xDataSourceName !== undefined) result.xDataSourceName = pen.xDataSourceName;
    if ((pen.xValueAxisName !== undefined || pen.xDataSourceName !== undefined) && pen.dataSourceName !== undefined)
      result.yDataSourceName = pen.dataSourceName;
    const color = getStaticValue(pen.color);
    if (color !== undefined) result.color = colorToCss(color);
    const visible = getStaticValue(pen.visible);
    if (visible !== undefined) result.visible = visible;
    const width = getStaticValue(pen.width);
    if (width !== undefined) result.width = width;
    const barWidthPercent = getStaticValue(pen.barWidthPercent);
    if (barWidthPercent !== undefined) result.barWidthPercent = barWidthPercent;
    const lineType = getStaticValue(pen.lineType);
    if (lineType !== undefined) result.lineType = lineType;
    const style = getStaticValue(pen.style);
    if (style !== undefined) result.style = style;
    const fill = getStaticValue(pen.fillVisible);
    if (fill !== undefined) result.fill = fill;
    const fillColor = getStaticValue(pen.fillColor);
    if (fillColor !== undefined) result.fillColor = colorToCss(fillColor);
    const lowerLimitColoring = getStaticValue(pen.lowerLimitColoring);
    if (lowerLimitColoring !== undefined) result.lowerLimitColoring = lowerLimitColoring;
    const lowerLimit = getStaticValue(pen.lowerLimitValue);
    if (lowerLimit !== undefined) result.lowerLimit = lowerLimit;
    const lowerLimitColor = getStaticValue(pen.lowerLimitColor);
    if (lowerLimitColor !== undefined) result.lowerLimitColor = colorToCss(lowerLimitColor);
    const upperLimitColoring = getStaticValue(pen.upperLimitColoring);
    if (upperLimitColoring !== undefined) result.upperLimitColoring = upperLimitColoring;
    const upperLimit = getStaticValue(pen.upperLimitValue);
    if (upperLimit !== undefined) result.upperLimit = upperLimit;
    const upperLimitColor = getStaticValue(pen.upperLimitColor);
    if (upperLimitColor !== undefined) result.upperLimitColor = colorToCss(upperLimitColor);
    const uncertainColoring = getStaticValue(pen.uncertainColoring);
    if (uncertainColoring !== undefined) result.uncertainColoring = uncertainColoring;
    const uncertainColor = getStaticValue(pen.uncertainColor);
    if (uncertainColor !== undefined) result.uncertainColor = colorToCss(uncertainColor);
    const showAlarms = getStaticValue(pen.showAlarms);
    if (showAlarms !== undefined) result.showAlarms = showAlarms;
    const valueAlignment = getStaticValue(pen.valueAlignment);
    if (valueAlignment !== undefined) result.valueAlignment = valueAlignment;
    const marker = getStaticValue(pen.marker);
    if (marker !== undefined) result.marker = marker;
    const markerColor = getStaticValue(pen.markerColor);
    if (markerColor !== undefined) result.markerColor = colorToCss(markerColor);
    const markerSize = getStaticValue(pen.markerSize);
    if (markerSize !== undefined) result.markerSize = markerSize;
    const minimum = getStaticValue(pen.minimumValue);
    if (minimum !== undefined) result.minimum = minimum;
    const maximum = getStaticValue(pen.maximumValue);
    if (maximum !== undefined) result.maximum = maximum;
    const axisScaleType = getStaticValue(pen.axisScaleType);
    if (axisScaleType !== undefined) result.axisScaleType = axisScaleType;
    const valueAxisDivisionCount = getStaticValue(pen.valueAxisDivisionCount);
    if (valueAxisDivisionCount !== undefined) result.valueAxisDivisionCount = valueAxisDivisionCount;
    const valueAxisAutoScale = getStaticValue(pen.valueAxisAutoScale);
    if (valueAxisAutoScale !== undefined) result.valueAxisAutoScale = valueAxisAutoScale;
    const exponentialFormat = getStaticValue(pen.exponentialFormat);
    if (exponentialFormat !== undefined) result.exponentialFormat = exponentialFormat;
    const autoDecimalPlaces = getStaticValue(pen.autoDecimalPlaces);
    if (autoDecimalPlaces !== undefined) result.autoDecimalPlaces = autoDecimalPlaces;
    const decimalPlaces = getStaticValue(pen.decimalPlaces);
    if (decimalPlaces !== undefined) result.decimalPlaces = decimalPlaces;
    if (pen.valueAxisName !== undefined) result.valueAxisName = pen.valueAxisName;
    const valueAxisVisible = getStaticValue(pen.valueAxisVisible);
    if (valueAxisVisible !== undefined) result.valueAxisVisible = valueAxisVisible;
    const valueAxisColor = getStaticValue(pen.valueAxisColor);
    if (valueAxisColor !== undefined) result.valueAxisColor = colorToCss(valueAxisColor);
    const valueAxisInTrendColor = getStaticValue(pen.valueAxisInTrendColor);
    if (valueAxisInTrendColor !== undefined) result.valueAxisInTrendColor = valueAxisInTrendColor;
    const valueAxisAlignment = getStaticValue(pen.valueAxisAlignment);
    if (valueAxisAlignment !== undefined) result.valueAxisAlignment = valueAxisAlignment;
    const valueAxisLabel = pen.valueAxisLabelText?.getText(cultureLcid) ?? pen.valueAxisLabel;
    if (valueAxisLabel !== undefined) result.valueAxisLabel = valueAxisLabel;
    const unit = pen.engineeringUnitText?.getText(cultureLcid) ?? pen.engineeringUnit;
    if (unit !== undefined) result.unit = unit;
    return result;
  }));
}

function appendBooleanAttribute(html: string[], name: string, value: boolean): void {
  if (value) {
    html.push(` ${name}`);
  }
}

// Native HTML and SVG titles are text-only. Prefer the localized plain
// companion, preserving literal markup in operator-entered plain text.
function tooltipText(text: HmiMultilingualText | undefined, culture?: number): string | undefined {
  if (!text) return undefined;
  const plain = text.getText(culture);
  if (!text.formattedTexts.size) return plain;
  const localizedFormat = culture !== undefined && text.formattedTexts.has(culture) && !text.texts.has(culture);
  if (plain && !localizedFormat) return plain;
  const entities: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0" };
  return text.getFormattedTextBody(culture)
    .replace(/<br\s*\/?>|<\/p\s*>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&(amp|lt|gt|quot|apos|nbsp|#\d+|#x[\da-fA-F]+);/g, (raw, key: string) => {
      if (!key.startsWith("#")) return entities[key];
      const code = key.startsWith("#x") ? parseInt(key.slice(2), 16) : Number(key.slice(1));
      return code <= 0x10ffff ? String.fromCodePoint(code) : raw;
    }).trim();
}

function appendTextAttribute(
  html: string[],
  name: string,
  property: HmiProperty<HmiMultilingualText> | undefined,
  context: HmiHtmlConvertContext,
): void {
  const value = getStaticValue(property);
  if (value === undefined) {
    return;
  }

  const culture = context.options.cultureLcid;
  appendAttribute(html, name, name === "title" ? tooltipText(value, culture) : value.getDisplayText(culture));
}

function appendStaticAttribute<T>(html: string[], name: string, property: HmiProperty<T> | undefined): void {
  const value = getStaticValue(property);
  if (value === undefined || value === null) {
    return;
  }

  if (typeof value === "boolean") {
    appendBooleanAttribute(html, name, value);
    return;
  }

  appendAttribute(html, name, formatAttributeValue(value));
}

function resolveStaticValue<T>(
  property: HmiProperty<T> | undefined,
  context: HmiHtmlConvertContext,
  convert: (value: unknown) => T | undefined,
): T | undefined {
  if (property?.kind === HmiPropertyKind.FaceplateInterface) {
    const name = (property as HmiFaceplateInterfaceProperty<T>).interfaceName;
    const value = context.tryGetFaceplateInterfaceValue(name);
    if (value !== undefined && value !== null) {
      const converted = convert(value);
      if (converted !== undefined) return converted;
    }
  }

  const selection = resolveMapping(property, context);
  if (selection) {
    const converted = convert(selection.entry === null ? selection.converter.defaultValue : selection.entry.value);
    if (converted !== undefined) return converted;
  }

  return property?.staticValue;
}

function resolveMapping<T>(property: HmiProperty<T> | undefined, context: HmiHtmlConvertContext) {
  const settings = (property as HmiDynamicProperty<T> | undefined)?.bindingSettings;
  const converter = settings?.valueConverter;
  const rawTagName = settings?.tagName ?? (property?.kind === HmiPropertyKind.Tag
    ? (property as HmiTagProperty<T>).tagName : undefined);
  const tagName = rawTagName === undefined ? undefined : context.scopeTagName(rawTagName);
  const tags = context.options.tagValues;
  if (settings?.useIndirectAddressing !== true && settings?.resourceList == null &&
      converter?.mappingTable && tagName !== undefined && tags?.has(tagName)) {
    const entry = evaluateHmiValueMapping(converter.mappingTable, tags.get(tagName), context.options.multiBitSelection);
    if (entry !== undefined) return { converter, entry };
  }
  return undefined;
}

function resolveColorFlash(property: HmiProperty<HmiColor> | undefined, context: HmiHtmlConvertContext) {
  const entry = resolveMapping(property, context)?.entry;
  if (entry) {
    const period = getHmiMappingFlashPeriodMilliseconds(entry);
    const primary = tryConvertFaceplateColorValue(entry.value);
    const alternate = tryConvertFaceplateColorValue(entry.alternateValue);
    if (period !== undefined && primary && alternate)
      return { primary, alternate, duration: String(period / 1000) };
  }
  if (property?.kind === HmiPropertyKind.Blink) {
    const blink = property as HmiBlinkProperty<HmiColor>;
    if (blink.staticValue && blink.blinkValue)
      return { primary: blink.staticValue, alternate: blink.blinkValue, duration: getBlinkDuration(blink.rate) };
  }
  return undefined;
}

function tryConvertFaceplateTextValue(value: unknown): HmiMultilingualText | undefined {
  if (value instanceof HmiMultilingualText) return value;
  return typeof value === "string" ? HmiMultilingualText.fromText(value) : undefined;
}

function tryConvertFaceplateBooleanValue(value: unknown): boolean | undefined {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value !== 0;
  if (typeof value === "bigint") return value !== 0n;
  if (typeof value === "string") {
    const text = value.trim().toLowerCase();
    if (text === "true") return true;
    if (text === "false") return false;
  }
  return undefined;
}

function tryConvertFaceplateInt32Value(value: unknown): number | undefined {
  if (typeof value === "boolean") return value ? 1 : 0;
  if (typeof value === "bigint")
    return value >= -2147483648n && value <= 2147483647n ? Number(value) : undefined;
  if (typeof value === "string") {
    if (!/^[\t\n\v\f\r ]*[+-]?\d+[\t\n\v\f\r ]*$/.test(value)) return undefined;
    value = Number(value);
  }
  if (typeof value !== "number" || !Number.isFinite(value)) return undefined;
  // Convert.ChangeType(Double, Int32) rounds half to even, not toward positive infinity.
  const floor = Math.floor(value), fraction = value - floor;
  const rounded = fraction < 0.5 ? floor : fraction > 0.5 ? floor + 1 : floor % 2 === 0 ? floor : floor + 1;
  return rounded >= -2147483648 && rounded <= 2147483647 ? rounded : undefined;
}

function tryConvertFaceplateDoubleValue(value: unknown): number | undefined {
  if (typeof value === "number") return value;
  if (typeof value === "boolean") return value ? 1 : 0;
  if (typeof value === "bigint")
    return value >= -9223372036854775808n && value <= 18446744073709551615n ? Number(value) : undefined;
  if (typeof value !== "string") return undefined;
  // Invariant Double parsing accepts grouping only before the decimal point,
  // exponents, ASCII numeric whitespace and trailing NULs. It does not accept JS hex.
  if (/^[\t\n\v\f\r ]*[+-]?(?:\d[\d,]*(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?[\t\n\v\f\r ]*\0*$/.test(value))
    return Number(value.replace(/,/g, "").replace(/\0+$/, ""));
  // CLR special-value parsing uses Unicode whitespace and case-insensitive symbols.
  const symbol = value.replace(/^[\u0009-\u000d \u0085\u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000]+|[\u0009-\u000d \u0085\u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000]+$/g, "").toLowerCase();
  if (/^[+-]?nan$/.test(symbol)) return NaN;
  if (/^[+]?infinity$/.test(symbol)) return Infinity;
  if (symbol === "-infinity") return -Infinity;
  return undefined;
}

function tryConvertFaceplateColorValue(value: unknown): HmiColor | undefined {
  if (!isHmiColor(value)) return undefined;
  return [value.alpha, value.red, value.green, value.blue].every(channel =>
    typeof channel === "number" && Number.isInteger(channel) && channel >= 0 && channel <= 255) ? value : undefined;
}

function tryConvertFaceplateImageValue(value: unknown): HmiImageSource | undefined {
  if (typeof value !== "object" || value === null) return undefined;
  const image = value as Partial<HmiImageSource>;
  if (image.kind !== HmiImageSourceKind.Uri && image.kind !== HmiImageSourceKind.DataUri) return undefined;
  return [image.uri, image.imageId, image.imageName].every(part => part === undefined || typeof part === "string")
    ? image as HmiImageSource : undefined;
}

function formatAttributeValue(value: unknown): string | undefined {
  if (value === undefined || value === null) {
    return undefined;
  }
  if (isHmiColor(value)) {
    return colorToCss(value);
  }
  if (typeof value === "number") {
    return toCss(value);
  }
  if (typeof value === "boolean") {
    return value ? "true" : "false";
  }
  if (typeof value === "string") {
    return value;
  }
  return String(value);
}

function appendMultilingualText(
  html: string[],
  text: HmiMultilingualText | undefined,
  context: HmiHtmlConvertContext,
): void {
  if (text === undefined) {
    return;
  }

  const formattedBody = text.getFormattedTextBody(context.options.cultureLcid);
  if (formattedBody.trim() !== "") {
    html.push(formattedBody);
    return;
  }

  html.push(escapeHtml(text.getText(context.options.cultureLcid)));
}

function formatFont(font: HmiFont | undefined): string | undefined {
  if (font === undefined) {
    return undefined;
  }

  const values: Record<string, string | number | boolean> = {};
  addFontValue(values, "name", font.name);
  addFontValue(values, "size", font.size);
  addFontValue(values, "characterWidth", font.characterWidth);
  addFontValue(values, "escapementAngle", font.escapementAngle);
  addFontValue(values, "orientationAngle", font.orientationAngle);
  addFontValue(values, "weight", font.weight);
  addFontValue(values, "bold", font.bold);
  addFontValue(values, "italic", font.italic);
  addFontValue(values, "underline", font.underline);
  addFontValue(values, "strikethrough", font.strikethrough);
  addFontValue(values, "characterSet", font.characterSet);
  addFontValue(values, "outputPrecision", font.outputPrecision);
  addFontValue(values, "clippingPrecision", font.clippingPrecision);
  addFontValue(values, "quality", font.quality);
  addFontValue(values, "pitchAndFamily", font.pitchAndFamily);

  return Object.keys(values).length === 0 ? undefined : JSON.stringify(values);
}

function addFontValue<T extends string | number | boolean>(
  values: Record<string, string | number | boolean>,
  name: string,
  property: HmiProperty<T> | undefined,
): void {
  const value = getStaticValue(property);
  if (value !== undefined && value !== null) {
    values[name] = value;
  }
}

function formatDynamicSvgPropertyValue(value: unknown): string | undefined {
  if (value === undefined || value === null) {
    return undefined;
  }
  if (isHmiColor(value)) {
    return colorToHmi(value);
  }
  if (typeof value === "number") {
    return toCss(value);
  }
  if (typeof value === "boolean") {
    return value ? "true" : "false";
  }
  if (typeof value === "string") {
    return value;
  }
  return String(value);
}

function toDynamicSvgAttributeName(name: string | undefined): string | undefined {
  if (!name?.trim()) {
    return undefined;
  }

  let result = "";
  for (let index = 0; index < name.length; index++) {
    const character = name[index];
    const lower = character.toLowerCase();
    if (character !== lower) {
      if (index > 0) {
        result += "-";
      }
      result += lower;
    } else {
      result += character;
    }
  }
  return result;
}

function appendDiv(
  html: string[],
  item: HmiScreenItemBase,
  cssClass: string | undefined,
  content: string | undefined,
  context: HmiHtmlConvertContext,
): void {
  html.push("<div");
  appendCommonAttributes(html, item, context);
  appendAttribute(html, "class", cssClass);
  html.push(">");
  if (content) {
    html.push(escapeHtml(content));
  }
  html.push("</div>");
}

function appendRuntimeKey(html: string[], item: HmiScreenItemBase, context: HmiHtmlConvertContext): void {
  appendAttribute(html, "data-hmi-node-key", context.nodeKey);
  if (context.nodeKey && item.events?.some(event =>
    /^(?:pressright|releaseright|(?:on)?rbutton(?:down|up))$/i.test(event.eventName.replace(/^Dyn\.(.*)\.Scripting#$/, "$1")))) {
    appendAttribute(html, "data-hmi-right-button", "true");
  }
}

function appendCommonAttributes(
  html: string[],
  item: HmiScreenItemBase,
  context: HmiHtmlConvertContext,
  includePaintedStyle = true,
  additionalStyle: string | null = null,
  includeInteractionAttributes = true
): void {
  if (includeInteractionAttributes) appendAttribute(html, "id", item.name);
  appendTextAttribute(html, "title", item.toolTipText, context);
  if (includeInteractionAttributes) appendStaticAttribute(html, "tabindex", item.tabIndex);
  const focusItem = item instanceof HmiWidgetBase || item instanceof HmiWindowBase ? item : undefined;
  const focusColor = getStaticValue(focusItem?.focusColor);
  const focusWidth = getStaticValue(focusItem?.focusWidth);
  const hasFocusWidth = focusWidth !== undefined && Number.isFinite(focusWidth) && focusWidth >= 0;
  appendAttribute(html, "data-focus-color", resolvePropertyPreview(focusItem?.focusColor));
  appendAttribute(html, "data-focus-width", resolvePropertyPreview(focusItem?.focusWidth));
  if (focusColor !== undefined || hasFocusWidth) appendAttribute(html, "data-hmi-focus-appearance", "true");
  appendAttribute(html, "data-hmi-security-code", item.securityCode);
  appendStaticAttribute(html, "data-adapt-border-to-content", item.adaptBorderToContent);
  if (item instanceof HmiText || item instanceof HmiWidgetBase) {
    const textLayout = getTextLayoutProperties(item, context);
    appendAttribute(html, "data-text-wrapping", resolvePropertyPreview(textLayout.wrapping));
    appendAttribute(html, "data-text-trimming", resolvePropertyPreview(textLayout.trimming));
  }
  if (item instanceof HmiTextWidgetBase) {
    const upperLimitColor = getStaticValue(item.aboveUpperLimitColor);
    const lowerLimitColor = getStaticValue(item.belowLowerLimitColor);
    if (upperLimitColor !== undefined) appendAttribute(html, "data-above-upper-limit-color", colorToCss(upperLimitColor));
    if (lowerLimitColor !== undefined) appendAttribute(html, "data-below-lower-limit-color", colorToCss(lowerLimitColor));
  }
  appendDisabledAttribute(html, item, context);
  if (includeInteractionAttributes) appendHotKeyAttributes(html, item);
  appendRuntimeKey(html, item, context);
  html.push(" style=\"position: absolute;");
  appendPosition(html, item, context);
  appendAdaptBorderToContentStyle(html, item);
  appendDisabledStyle(html, item, context);
  appendOpacity(html, item, context);
  appendDesignShadow(html, item, context);
  if (includePaintedStyle && item instanceof HmiPaintedScreenItemBase) {
    appendStyle(html, item, context);
  }
  if (additionalStyle) {
    html.push(additionalStyle);
  }
  if (focusColor !== undefined) html.push(`--hmi-focus-color: ${colorToCss(focusColor)};`);
  if (hasFocusWidth) html.push(`--hmi-focus-width: ${toCss(focusWidth)}px;`);
  appendItemTransform(html, item, context);
  html.push("\"");
}

function appendItemTransform(html: string[], item: HmiScreenItemBase, context: HmiHtmlConvertContext): void {
  if (item.rotationAngle === undefined) return;

  const rotationAngle = resolveFiniteTagSnapshotNumber(item.rotationAngle, context);
  html.push(`transform: rotate(${toCss(rotationAngle)}deg);`);
  const rotationCenterX = getStaticValue(item.rotationCenterX);
  const rotationCenterY = getStaticValue(item.rotationCenterY);
  if (rotationCenterX !== undefined || rotationCenterY !== undefined ||
      item.rotationCenterXPercent !== undefined || item.rotationCenterYPercent !== undefined) {
    const placement = getStaticValue(item.rotationCenterPlacement);
    const x = getTransformOriginCoordinate(rotationCenterX, item.rotationCenterXPercent, getStaticValueOrDefault(item.x, 0), placement, context);
    const y = getTransformOriginCoordinate(rotationCenterY, item.rotationCenterYPercent, getStaticValueOrDefault(item.y, 0), placement, context);
    html.push(`transform-origin: ${x} ${y};`);
  } else {
    html.push("transform-origin: center;");
  }
}

function getTransformOriginCoordinate(value: number | undefined, percentage: HmiProperty<number> | undefined,
  position: number, placement: string | undefined, context: HmiHtmlConvertContext): string {
  const percent = tryResolveTagSnapshotValue(percentage, context, tryConvertFaceplateDoubleValue);
  if (percent !== undefined && Number.isFinite(percent)) return `${toCss(percent)}%`;
  if (value === undefined) return percentage === undefined ? "50%" : `${toCss(getStaticValueOrDefault(percentage, 0))}%`;
  switch (placement) {
    case "AbsoluteFromCenter": return `calc(50% + ${toCss(value)}px)`;
    case "NormedFromCenter": return `${toCss((1 + value) * 50)}%`;
    case "AbsoluteToContainer": return `${toCss(value - position)}px`;
    default: return `${toCss(value)}px`;
  }
}

function appendSymbolAttributes(html: string[], symbolContainer: HmiSymbolContainer, context: HmiHtmlConvertContext): void {
  appendAttribute(html, "id", symbolContainer.name);
  appendTextAttribute(html, "title", symbolContainer.toolTipText, context);
  appendStaticAttribute(html, "tabindex", symbolContainer.tabIndex);
  appendAttribute(html, "data-hmi-security-code", symbolContainer.securityCode);
  appendDisabledAttribute(html, symbolContainer, context);
  appendRuntimeKey(html, symbolContainer, context);
  appendAttribute(html, "data-hmi-fill-color-mode", getStaticValue(symbolContainer.fillColorMode));
  appendAttribute(html, "data-hmi-flip", getStaticValue(symbolContainer.flip));
  html.push(" style=\"position: absolute; overflow: hidden;");
  appendPosition(html, symbolContainer, context);
  appendDisabledStyle(html, symbolContainer, context);
  appendOpacity(html, symbolContainer, context);
  appendDesignShadow(html, symbolContainer, context);
  appendStyle(html, symbolContainer, context);
  appendSymbolTransform(html, symbolContainer);
  html.push("\"");
}

function appendSymbolTransform(html: string[], symbolContainer: HmiSymbolContainer): void {
  const transforms: string[] = [];
  const flip = getStaticValue(symbolContainer.flip);
  switch (flip) {
    case HmiSymbolFlipMode.Horizontal:
      transforms.push("scaleX(-1)");
      break;
    case HmiSymbolFlipMode.Vertical:
      transforms.push("scaleY(-1)");
      break;
    case HmiSymbolFlipMode.HorizontalAndVertical:
      transforms.push("scale(-1, -1)");
      break;
  }

  if (symbolContainer.rotationAngle !== undefined) {
    transforms.push(`rotate(${toCss(getStaticValueOrDefault(symbolContainer.rotationAngle, 0))}deg)`);
  }

  if (transforms.length > 0) {
    html.push(`transform: ${transforms.join(" ")};transform-origin: center;`);
  }
}

function appendPosition(html: string[], item: HmiScreenItemBase, context: HmiHtmlConvertContext): void {
  html.push(`left: ${toCss(getStaticValueOrDefault(item.x, 0) + context.positionOffsetX)}px;`);
  html.push(`top: ${toCss(getStaticValueOrDefault(item.y, 0) + context.positionOffsetY)}px;`);
  appendSize(html, getStaticValueOrDefault(item.width, 0), getStaticValueOrDefault(item.height, 0));
}

function appendOpacity(html: string[], item: HmiScreenItemBase, context: HmiHtmlConvertContext): void {
  const configuredOpacity = resolveItemOpacity(item, context);
  const keepOpaque = item instanceof HmiText && item.keepTextOpaqueUnderPartialTransparency ||
    item instanceof HmiWidgetBase && item.keepFieldOpaqueUnderPartialTransparency;
  const opacity = keepOpaque && configuredOpacity !== undefined && configuredOpacity > 0 && configuredOpacity < 1
    ? undefined : configuredOpacity;
  const engineeringOpacity = context.options.includeInvisibleItems &&
    resolveStaticValue(item.visible, context, tryConvertFaceplateBooleanValue) === false ? 0.5 : 1;
  if (opacity !== undefined || engineeringOpacity !== 1) {
    html.push(`opacity: ${toCss(Math.min(Math.max(opacity ?? 1, 0), 1) * engineeringOpacity)};`);
  }
}

function resolveItemOpacity(item: HmiScreenItemBase, context: HmiHtmlConvertContext): number | undefined {
  let opacity = getStaticValue(context.effectiveProperties.resolve(item, "Opacity", item.opacity));
  if (item.transparencyPercent !== undefined) {
    const percent = resolveFiniteTagSnapshotNumber(item.transparencyPercent, context);
    if (Number.isFinite(percent)) opacity = 1 - Math.min(Math.max(percent, 0), 100) / 100;
  }
  return opacity;
}

function withSurfaceOpacity(color: string, opacity: number): string {
  return opacity === 1 ? color : `color-mix(in srgb, ${color} ${toCss(opacity * 100)}%, transparent)`;
}

function appendAdaptBorderToContentStyle(html: string[], item: HmiScreenItemBase): void {
  if (getStaticValueOrDefault(item.adaptBorderToContent, false)) {
    html.push("width: max-content;height: max-content;white-space: nowrap;");
  }
}

function isPreviewEnabled(item: HmiScreenItemBase, context: HmiHtmlConvertContext): boolean {
  const resolve = item instanceof HmiIOField ? resolveTagSnapshotValue : resolveStaticValue;
  return resolve(item.enabled, context, tryConvertFaceplateBooleanValue) ?? true;
}

function usesDisabledForeground(item: HmiPaintedScreenItemBase, context: HmiHtmlConvertContext): boolean {
  const resolve = item instanceof HmiIOField ? resolveTagSnapshotValue : resolveStaticValue;
  return !isPreviewEnabled(item, context) && (resolve(item.useDisabledForegroundColor, context, tryConvertFaceplateBooleanValue) ?? false);
}

function appendDisabledAttribute(html: string[], item: HmiScreenItemBase, context: HmiHtmlConvertContext): void {
  if (!isPreviewEnabled(item, context)) {
    appendAttribute(html, "aria-disabled", "true");
  }
  if (item instanceof HmiPaintedScreenItemBase) {
    appendAttribute(html, "data-disabled-foreground-color", formatAttributeValue(getStaticValue(item.disabledForegroundColor)));
    appendAttribute(html, "data-disabled-foreground-shadow-color", formatAttributeValue(getStaticValue(item.disabledForegroundShadowColor)));
    appendAttribute(html, "data-use-disabled-foreground-color", formatAttributeValue(getStaticValue(item.useDisabledForegroundColor)));
  }
}

function appendDisabledStyle(html: string[], item: HmiScreenItemBase, context: HmiHtmlConvertContext): void {
  if (!isPreviewEnabled(item, context)) {
    html.push("pointer-events: none;");
  }
}

function appendHotKeyAttributes(html: string[], item: HmiScreenItemBase): void {
  const hotKeyProperty = item instanceof HmiButtonBase || item instanceof HmiIOField
    ? item.hotKey
    : undefined;
  const hotKey = getStaticValue(hotKeyProperty);
  if (!hotKey) return;

  appendAttribute(html, "data-hmi-hot-key", hotKey);
  appendAttribute(html, "aria-keyshortcuts", toAriaKeyShortcuts(hotKey));
}

function toAriaKeyShortcuts(hotKey: string): string {
  return hotKey.split("+").map(part => {
    switch (part.toUpperCase()) {
      case "CTRL": return "Control";
      case "WIN": return "Meta";
      default: return part;
    }
  }).join("+");
}

function appendDesignShadow(html: string[], item: HmiScreenItemBase, context: HmiHtmlConvertContext): void {
  let configuredShadow: HmiProperty<boolean> | undefined;
  if (item instanceof HmiShapeBase || item instanceof HmiWidgetBase || item instanceof HmiWindowBase) {
    configuredShadow = item.useDesignShadowSettings;
  }
  const useDesignShadow = context.effectiveProperties.resolve(item, "UseDesignShadowSettings", configuredShadow);
  if (getStaticValueOrDefault(useDesignShadow, false)) {
    html.push("filter: drop-shadow(3px 3px 3px rgba(0, 0, 0, 0.35));");
  }
}

function appendSize(html: string[], width: number, height: number): void {
  if (width > 0) {
    html.push(`width: ${toCss(width)}px;`);
  }
  if (height > 0) {
    html.push(`height: ${toCss(height)}px;`);
  }
}

function appendScreenStyle(html: string[], screen: HmiScreenBase, backgroundImageUri: string | undefined): void {
  appendColorStyle(html, "background-color", screen.backgroundColor);
  const pattern = getStaticValue(screen.fillPattern);
  if (pattern !== undefined) {
    appendFillPatternCss(html, pattern, getStaticValue(screen.patternColor) ?? hmiColorFromArgb(255, 0, 0, 0));
    appendScreenFillPatternAlignment(html, screen, pattern);
  }
  appendColorGradientStyle(html, getColorGradient(screen));
  if (backgroundImageUri?.trim()) {
    html.push(`background-image: url(&quot;${escapeHtml(backgroundImageUri)}&quot;);`);
    switch (getStaticValue(screen.backgroundImageLayout) ?? HmiBackgroundImageLayout.Normal) {
      case HmiBackgroundImageLayout.Tile:
        html.push("background-repeat: repeat;background-size: auto;");
        break;
      case HmiBackgroundImageLayout.StretchToViewport:
      case HmiBackgroundImageLayout.StretchToScreen:
        html.push("background-repeat: no-repeat;background-size: 100% 100%;");
        break;
      default:
        html.push("background-repeat: no-repeat;background-size: auto;");
        break;
    }
  }
}

function appendScreenFillPatternAlignment(
  html: string[],
  screen: HmiScreenBase,
  pattern: HmiFillPattern,
): void {
  if (getStaticValue(screen.fillPatternAlignment) !== HmiFillPatternAlignment.StretchToViewport ||
      pattern === HmiFillPattern.Solid || pattern === HmiFillPattern.Transparent) {
    return;
  }

  const width = getStaticValueOrDefault(screen.width, 0);
  const height = getStaticValueOrDefault(screen.height, 0);
  if (width <= 0 || height <= 0) return;
  const tileSize = pattern === HmiFillPattern.CheckersFiner || pattern === HmiFillPattern.DiagonalCrossFiner ? 4 : 8;
  html.push(`background-size: ${toCss(tileSize / width * 100)}% ${toCss(tileSize / height * 100)}%;`);
}

function hasThicknessEdges(value: unknown): value is {
  top: HmiProperty<number>;
  right: HmiProperty<number>;
  bottom: HmiProperty<number>;
  left: HmiProperty<number>;
} {
  return (
    typeof value === "object" &&
    value !== null &&
    "top" in value &&
    "right" in value &&
    "bottom" in value &&
    "left" in value
  );
}

function resolveIoFieldLimitBackground(field: HmiIOField, context: HmiHtmlConvertContext): HmiColor | undefined {
  const states = context.options.tagLimitStates;
  if (states === undefined ||
      resolveTagSnapshotValue(field.useTagLimitBackground, context, value => typeof value === "boolean" ? value : undefined) !== true)
    return undefined;
  const tagName = getDirectTagName(field.processValue) ?? getDirectTagName(field.text);
  if (tagName === undefined) return undefined;
  const state = states.get(context.scopeTagName(tagName));
  const color = state === HmiTagLimitState.AboveUpperLimit ? field.aboveUpperLimitColor
    : state === HmiTagLimitState.BelowLowerLimit ? field.belowLowerLimitColor : undefined;
  return resolveTagSnapshotValue(color, context, tryConvertFaceplateColorValue);
}

function appendStyle(html: string[], item: HmiPaintedScreenItemBase, context: HmiHtmlConvertContext): void {
  const opacity = item instanceof HmiText && item.keepTextOpaqueUnderPartialTransparency ? resolveItemOpacity(item, context) : undefined;
  const surfaceOpacity = opacity !== undefined && opacity > 0 && opacity < 1 ? opacity : 1;
  const suppressBorderStyle = item instanceof HmiCheckBoxGroup || item instanceof HmiRadioButtonGroup;
  const borderStyle = getBorderStyleCss(item, context);
  const animations: string[] = [];
  const useDisabledForegroundColor = usesDisabledForeground(item, context);
  let foregroundColor = context.effectiveProperties.resolve(item, "ForegroundColor", item.foregroundColor);
  if (item instanceof HmiBar && !resolveBarFlag(item.showScale, context))
    foregroundColor = getBarThresholdFillColor(item, context) ?? foregroundColor;
  if (useDisabledForegroundColor) {
    const disabledForeground = context.effectiveProperties.resolve(
      item,
      "DisabledForegroundColor",
      item.disabledForegroundColor,
    );
    const snapshot = item instanceof HmiIOField
      ? tryResolveTagSnapshotValue(disabledForeground, context, tryConvertFaceplateColorValue)
      : undefined;
    foregroundColor = snapshot !== undefined ? staticProperty(snapshot) : disabledForeground ?? foregroundColor;
  }
  const foregroundBlink = resolveColorFlash(foregroundColor, context);
  if (foregroundBlink) {
    html.push(`--hmi-foreground-color-off: ${colorToCss(foregroundBlink.primary)};`);
    html.push(`--hmi-foreground-color-on: ${colorToCss(foregroundBlink.alternate)};`);
    animations.push(`hmi-foreground-color-flash ${foregroundBlink.duration}s steps(1, end) infinite`);
  } else {
    appendColorStyle(html, "color", foregroundColor, context);
  }
  if (useDisabledForegroundColor) {
    const resolve = item instanceof HmiIOField ? resolveTagSnapshotValue : resolveStaticValue;
    const shadow = resolve(context.effectiveProperties.resolve(
      item,
      "DisabledForegroundShadowColor",
      item.disabledForegroundShadowColor,
    ), context, tryConvertFaceplateColorValue);
    if (shadow !== undefined) html.push(`text-shadow: 1px 1px ${colorToCss(shadow)};`);
  }
  if (!(item instanceof HmiGauge)) {
    const backgroundColor = getFillPattern(item, context) === HmiFillPattern.Transparent
      ? undefined : context.effectiveProperties.resolve(item, "BackgroundColor", item.backgroundColor);
    const backgroundBlink = resolveColorFlash(backgroundColor, context);
    if (backgroundBlink) {
      // Native browser input styling needs a background declaration to paint animated colors.
      if (item instanceof HmiIOField)
        html.push(`background-color: ${withSurfaceOpacity(colorToCss(backgroundBlink.primary), surfaceOpacity)};`);
      html.push(`--hmi-background-color-off: ${withSurfaceOpacity(colorToCss(backgroundBlink.primary), surfaceOpacity)};`);
      html.push(`--hmi-background-color-on: ${withSurfaceOpacity(colorToCss(backgroundBlink.alternate), surfaceOpacity)};`);
      const animation = item instanceof HmiRectangle && tryGetFillPercentage(item, context) !== undefined
        ? "hmi-level-fill-color-flash"
        : "hmi-background-color-flash";
      animations.push(`${animation} ${backgroundBlink.duration}s steps(1, end) infinite`);
    } else {
      const limitBackground = item instanceof HmiIOField ? resolveIoFieldLimitBackground(item, context) : undefined;
      if (limitBackground === undefined)
        appendColorStyle(html, "background-color", backgroundColor, context, surfaceOpacity);
      else
        html.push(`background-color: ${withSurfaceOpacity(colorToCss(limitBackground), surfaceOpacity)};`);
    }
    const barTrackColor = resolveStaticValue(backgroundColor, context, tryConvertFaceplateColorValue);
    if (item instanceof HmiBar && barTrackColor !== undefined)
      html.push(`--hmi-bar-track-background: ${colorToCss(barTrackColor)};`);
  }
  let borderColor = context.effectiveProperties.resolve(item, "BorderColor", item.borderColor);
  let borderWidth = context.effectiveProperties.resolve(item, "BorderWidth", item.borderWidth);
  const framedShapeBorder = (item instanceof HmiRectangle || item instanceof HmiText || item instanceof HmiGraphicView) && item.drawStrokeInsideFrame !== undefined;
  if (framedShapeBorder && item instanceof HmiShapeBase) {
    borderColor = context.effectiveProperties.resolve(item, "LineColor", item.lineColor) ?? borderColor;
    borderWidth = context.effectiveProperties.resolve(item, "LineWidth", item.lineWidth) ?? borderWidth;
  }
  const borderBlink = resolveColorFlash(borderColor, context);
  const resolvedBorderWidth = getStaticValue(borderWidth);
  const centeredBorder = resolvedBorderWidth !== undefined && resolvedBorderWidth > 1 &&
    ((item instanceof HmiBar || item instanceof HmiSlider) && item.drawInsideFrame !== undefined &&
      !getStaticValue(context.effectiveProperties.resolve(item, "DrawInsideFrame", item.drawInsideFrame)) ||
     (item instanceof HmiRectangle || item instanceof HmiText || item instanceof HmiGraphicView) && item.drawStrokeInsideFrame !== undefined &&
      !getStaticValue(context.effectiveProperties.resolve(item, "DrawStrokeInsideFrame", item.drawStrokeInsideFrame)) ||
     item instanceof HmiButton && item.drawStrokeInsideFrame !== undefined &&
      !getStaticValue(item.drawStrokeInsideFrame) ||
     item instanceof HmiSymbolicIOField && item.drawStrokeInsideFrame !== undefined &&
      !getStaticValue(context.effectiveProperties.resolve(item, "DrawStrokeInsideFrame", item.drawStrokeInsideFrame)));
  if (borderBlink) {
    html.push(`--hmi-border-color-off: ${withSurfaceOpacity(colorToCss(borderBlink.primary), surfaceOpacity)};`);
    html.push(`--hmi-border-color-on: ${withSurfaceOpacity(colorToCss(borderBlink.alternate), surfaceOpacity)};`);
    animations.push(`${centeredBorder ? "hmi-outline-color-flash" : "hmi-border-color-flash"} ${borderBlink.duration}s steps(1, end) infinite`);
  } else {
    appendColorStyle(html, "border-color", borderColor, context, surfaceOpacity);
  }
  if (animations.length > 0)
    html.push(`animation: ${animations.join(", ")};`);
  appendWidthStyle(html, borderWidth, borderStyle, !suppressBorderStyle);
  if (centeredBorder && resolvedBorderWidth !== undefined) {
    const color = resolveStaticValue(borderColor, context, tryConvertFaceplateColorValue);
    html.push(`border-width: 0px;outline-style: ${borderStyle};outline-width: ${toCss(resolvedBorderWidth)}px;`);
    html.push(`outline-offset: ${toCss(-resolvedBorderWidth / 2)}px;outline-color: ${withSurfaceOpacity(color === undefined ? "currentColor" : colorToCss(color), surfaceOpacity)};`);
  }
  if (item instanceof HmiShapeBase && !framedShapeBorder) {
    appendColorStyle(html, "border-color", item.lineColor, context, surfaceOpacity);
    appendWidthStyle(html, item.lineWidth, borderStyle);
  }
  if (surfaceOpacity !== 1 && !centeredBorder) {
    html.push("background-clip: padding-box;");
    if (borderColor === undefined && (!(item instanceof HmiShapeBase) || item.lineColor === undefined)) {
      html.push(`border-color: ${withSurfaceOpacity("currentColor", surfaceOpacity)};`);
    }
  }
  appendFillPatternStyle(html, item, context, surfaceOpacity);
  const colorGradient = getColorGradient(item);
  appendColorGradientStyle(html, colorGradient, "background-image", surfaceOpacity);
  if (item instanceof HmiBar)
    appendColorGradientStyle(html, colorGradient, "--hmi-bar-track-background");
  if (item instanceof HmiBar) {
    const explicitTrackColor = resolveStaticValue(context.effectiveProperties.resolve(item, "TrackColor", item.trackColor), context, tryConvertFaceplateColorValue);
    if (explicitTrackColor !== undefined)
      html.push(`--hmi-bar-track-background: ${colorToCss(explicitTrackColor)} !important;`);
  }
  if (item.margin !== undefined) {
    html.push(
      `margin: ${toCss(getStaticValueOrDefault(item.margin.top, 0))}px ${toCss(
        getStaticValueOrDefault(item.margin.right, 0),
      )}px ${toCss(getStaticValueOrDefault(item.margin.bottom, 0))}px ${toCss(
        getStaticValueOrDefault(item.margin.left, 0),
      )}px;`,
    );
  }
  const centeredTextInset = item instanceof HmiText && centeredBorder ? (resolvedBorderWidth ?? 0) / 2 : 0;
  const thicknessPadding = hasThicknessEdges(item.padding) ? item.padding : undefined;
  if (thicknessPadding !== undefined || centeredTextInset > 0) {
    html.push(
      `padding: ${toCss(getStaticValueOrDefault(thicknessPadding?.top, 0) + centeredTextInset)}px ${toCss(
        getStaticValueOrDefault(thicknessPadding?.right, 0) + centeredTextInset,
      )}px ${toCss(getStaticValueOrDefault(thicknessPadding?.bottom, 0) + centeredTextInset)}px ${toCss(
        getStaticValueOrDefault(thicknessPadding?.left, 0) + centeredTextInset,
      )}px;`,
    );
  }

  const font = getFont(item)?.getForCulture(context.options.cultureLcid);
  if (font !== undefined) {
    appendFont(html, font.getForCulture(context.options.cultureLcid));
  }

  const horizontalAlignment = getStaticValue(
    context.effectiveProperties.resolve(item, "HorizontalAlignment", getHorizontalAlignment(item)),
  );
  if (horizontalAlignment !== undefined) {
    html.push(`text-align: ${horizontalAlignmentToCss(horizontalAlignment)};`);
    html.push(`justify-content: ${horizontalAlignmentToFlexCss(horizontalAlignment)};`);
  }

  const verticalAlignment = getStaticValue(
    context.effectiveProperties.resolve(item, "VerticalAlignment", getVerticalAlignment(item)),
  );
  if (verticalAlignment !== undefined) {
    html.push("display: flex;");
    html.push(`align-items: ${verticalAlignmentToCss(verticalAlignment)};`);
  }
}

function getBorderStyleCss(item: HmiPaintedScreenItemBase, context: HmiHtmlConvertContext): string {
  const style = item instanceof HmiShapeBase
    ? context.effectiveProperties.tryGetStaticValue<number>(item, "DashType", item.dashType).value
      ?? context.effectiveProperties.tryGetStaticValue<number>(item, "BorderStyle", item.borderStyle).value
    : context.effectiveProperties.tryGetStaticValue<number>(item, "BorderStyle", item.borderStyle).value;

  switch (style) {
    case HmiLineStyle.None:
      return "none";
    case HmiLineStyle.Dash:
    case HmiLineStyle.DashDot:
    case HmiLineStyle.DashDotDot:
      return "dashed";
    case HmiLineStyle.Dot:
      return "dotted";
    case HmiLineStyle.Double:
      return "double";
    case HmiLineStyle.Style3D:
      return "groove";
    default:
      return "solid";
  }
}

function getFont(item: HmiScreenItemBase): HmiFont | undefined {
  if (item instanceof HmiText) {
    return item.font;
  }
  if (item instanceof HmiAlarmIndicator) {
    return item.font;
  }
  if (item instanceof HmiWidgetBase) {
    return item.font;
  }
  return undefined;
}

function getHorizontalAlignment(item: HmiScreenItemBase): HmiProperty<HmiHorizontalAlignment> | undefined {
  if (item instanceof HmiText) {
    return item.horizontalAlignment;
  }
  if (item instanceof HmiAlarmIndicator) {
    return item.horizontalAlignment;
  }
  if (item instanceof HmiWidgetBase) {
    return item.horizontalAlignment;
  }
  return undefined;
}

function getVerticalAlignment(item: HmiScreenItemBase): HmiProperty<HmiVerticalAlignment> | undefined {
  if (item instanceof HmiText) {
    return item.verticalAlignment;
  }
  if (item instanceof HmiAlarmIndicator) {
    return item.verticalAlignment;
  }
  if (item instanceof HmiWidgetBase) {
    return item.verticalAlignment;
  }
  return undefined;
}

function appendToolbarFontStyle(style: string[], font: HmiFont | undefined): void {
  if (font === undefined) return;
  appendFont(style, font);
  if (getStaticValue(font.italic) === false) style.push("font-style: normal;");
  if (getStaticValue(font.bold) === false && (getStaticValue(font.weight) ?? 0) <= 0) style.push("font-weight: normal;");
  if (getStaticValue(font.underline) === false && getStaticValue(font.strikethrough) === false) style.push("text-decoration: none;");
}

function appendFont(html: string[], font: HmiFont, encodeName = true): void {
  const name = getStaticValue(font.name);
  const size = getStaticValue(font.size);
  const weight = getStaticValue(font.weight);
  if (name?.trim()) {
    html.push(`font-family: ${encodeName ? escapeHtml(name) : name};`);
  }
  if (size !== undefined) {
    html.push(`font-size: ${toCss(size)}px;`);
  }
  if (weight !== undefined && weight > 0) {
    html.push(`font-weight: ${weight};`);
  } else if (getStaticValueOrDefault(font.bold, false)) {
    html.push("font-weight: bold;");
  }
  if (getStaticValueOrDefault(font.italic, false)) {
    html.push("font-style: italic;");
  }
  const decorations = [];
  if (getStaticValueOrDefault(font.underline, false)) decorations.push("underline");
  if (getStaticValueOrDefault(font.strikethrough, false)) decorations.push("line-through");
  if (decorations.length > 0) html.push(`text-decoration: ${decorations.join(" ")};`);
}

function appendColorStyle(html: string[], name: string, property: HmiProperty<HmiColor> | undefined, context?: HmiHtmlConvertContext,
  surfaceOpacity = 1): void {
  const value = context === undefined ? getStaticValue(property) : resolveStaticValue(property, context, tryConvertFaceplateColorValue);
  if (value !== undefined) {
    html.push(`${name}: ${withSurfaceOpacity(colorToCss(value), surfaceOpacity)};`);
  }
}

function appendWidthStyle(
  html: string[],
  property: HmiProperty<number> | undefined,
  borderStyle: string,
  includeBorderStyle = true,
): void {
  const value = getStaticValue(property);
  if (value !== undefined) {
    if (includeBorderStyle) {
      html.push(`border-style: ${borderStyle};`);
    }
    html.push(`border-width: ${toCss(value)}px;`);
  }
}

function appendSvgAttribute(html: string[], name: string, value: number): void {
  appendAttribute(html, name, toCss(value));
}

function appendRuntimeModule(html: string[]): void {
  html.push("<script type=\"module\">");
  html.push(hmiHtmlRuntimeModuleScript);
  html.push("</script>");
}

function appendGlobalStyle(html: string[]): void {
  html.push("<style>");
  html.push(hmiHtmlCommonStyle);
  html.push("</style>");
}

function appendAttribute(html: string[], name: string | undefined, value: string | undefined, preserveEmpty = false): void {
  if (!name?.trim() || value === undefined || (!preserveEmpty && !value.trim())) {
    return;
  }
  html.push(` ${name}="${escapeHtml(value)}"`);
}

function isHmiColor(value: unknown): value is HmiColor {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  return "alpha" in value && "red" in value && "green" in value && "blue" in value;
}

function toSvgPoint(shape: HmiPointBasedShapeBase, point: HmiPoint): string {
  let x = point.x;
  let y = point.y;
  if (shape.pointCoordinateSpace === HmiPointCoordinateSpace.ScreenAbsolute) {
    x -= getStaticValueOrDefault(shape.x, 0);
    y -= getStaticValueOrDefault(shape.y, 0);
  }

  return `${toCss(x)},${toCss(y)}`;
}

function toSvgLineX(line: HmiLine, x: number): number {
  return line.pointCoordinateSpace === HmiPointCoordinateSpace.ScreenAbsolute
    ? x - getStaticValueOrDefault(line.x, 0)
    : x;
}

function toSvgLineY(line: HmiLine, y: number): number {
  return line.pointCoordinateSpace === HmiPointCoordinateSpace.ScreenAbsolute
    ? y - getStaticValueOrDefault(line.y, 0)
    : y;
}

function getSvgWidth(item: HmiScreenItemBase): number {
  return getStaticValueOrDefault(item.width, 1);
}

function getSvgHeight(item: HmiScreenItemBase): number {
  return getStaticValueOrDefault(item.height, 1);
}

function toCss(value: number): string {
  return Number.isFinite(value) ? Number(value.toFixed(3)).toString() : "0";
}

function colorToCss(color: HmiColor): string {
  if (color.alpha === 255) {
    return `#${toHex(color.red)}${toHex(color.green)}${toHex(color.blue)}`;
  }

  return `rgba(${color.red},${color.green},${color.blue},${toCss(color.alpha / 255)})`;
}

function colorToHmi(color: HmiColor): string {
  return `0x${toHex(color.alpha)}${toHex(color.red)}${toHex(color.green)}${toHex(color.blue)}`;
}

function toHex(value: number): string {
  return Math.max(0, Math.min(255, value)).toString(16).padStart(2, "0").toUpperCase();
}

function horizontalAlignmentToCss(alignment: HmiHorizontalAlignment): string {
  switch (alignment) {
    case HmiHorizontalAlignment.Left:
      return "left";
    case HmiHorizontalAlignment.Right:
      return "right";
    case HmiHorizontalAlignment.Stretch:
      return "justify";
    default:
      return "center";
  }
}

function horizontalAlignmentToFlexCss(alignment: HmiHorizontalAlignment): string {
  switch (alignment) {
    case HmiHorizontalAlignment.Left:
      return "flex-start";
    case HmiHorizontalAlignment.Right:
      return "flex-end";
    case HmiHorizontalAlignment.Stretch:
      return "stretch";
    default:
      return "center";
  }
}

function verticalAlignmentToCss(alignment: HmiVerticalAlignment): string {
  switch (alignment) {
    case HmiVerticalAlignment.Top:
      return "flex-start";
    case HmiVerticalAlignment.Bottom:
      return "flex-end";
    case HmiVerticalAlignment.Stretch:
      return "stretch";
    default:
      return "center";
  }
}

const inlineTiffImages = new WeakMap<HmiImageSource, { uri: string; png: Promise<string | null> }>();

async function resolveImageUri(
  image: HmiImageSource | undefined,
  project: IHmiProject | undefined,
  signal?: AbortSignal,
  cultureLcid?: number,
): Promise<string | undefined> {
  if (image === undefined) {
    return undefined;
  }
  const uri = (cultureLcid === undefined ? undefined : image.localizedUris?.get(cultureLcid)) ?? image.uri;
  if (uri?.trim()) {
    const tiffHeader = /^data:image\/tiff?;base64,/i.exec(uri);
    if (tiffHeader) {
      const cached = inlineTiffImages.get(image);
      if (cached?.uri === uri) return (await cached.png) ?? undefined;
      try {
        const png = new TiffToPngRenderer().render(fromBase64(uri.slice(tiffHeader[0].length)), ".tif");
        inlineTiffImages.set(image, { uri, png });
        return (await png) ?? undefined;
      } catch {
        return undefined;
      }
    }
    return resolveMetafileDataUri(uri) ?? uri;
  }
  if (project === undefined || !image.imageId?.trim()) {
    return undefined;
  }

  const resolved = await project.getImage(image.imageId, signal);
  const selected = (cultureLcid === undefined ? undefined : resolved?.localizedImages?.get(cultureLcid)) ?? resolved;
  if (selected && (selected.imageType === HmiImageType.Tif || /^image\/tiff?$/i.test(selected.mimeType ?? "")))
    return (await new TiffToPngRenderer().render(selected.data, ".tif")) ?? undefined;
  return resolveImageUriFromImage(selected);
}

// Inline WinCC icons recur across frames and languages. Limit retained URI data per worker.
const metafileUris = new Map<string, string>();
let metafileChars = 0;
function resolveMetafileDataUri(uri: string): string | undefined {
  const header = /^data:([^,]*);base64,/i.exec(uri);
  if (!header) return undefined;
  const mediaType = header[1]!;
  if (!isMetafileMimeType(mediaType)) {
    return undefined;
  }

  try {
    const cached = metafileUris.get(uri);
    if (cached) return cached;
    const data = fromBase64(uri.slice(header[0].length));
    const extension = mediaType.toLowerCase().includes("wmf") ? ".wmf" : ".emf";
    const svg = new MetafileToSvgRenderer().render(data, extension);
    if (!svg?.trim()) return undefined;
    const result = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    const size = uri.length + result.length;
    if (size <= 512_000) {
      while (metafileChars + size > 4_000_000) {
        const [key, value] = metafileUris.entries().next().value!;
        metafileChars -= key.length + value.length;
        metafileUris.delete(key);
      }
      metafileUris.set(uri, result);
      metafileChars += size;
    }
    return result;
  } catch {
    return undefined;
  }
}

function resolveImageUriFromImage(image: HmiImage | undefined): string | undefined {
  if (image === undefined || image.data.byteLength === 0) {
    return undefined;
  }

  if (hasDibExtension(image.name) || hasDibExtension(image.id)) {
    const bitmap = wrapPackedDib(image.data);
    if (bitmap !== undefined) return `data:image/bmp;base64,${toBase64(bitmap)}`;
  }

  if (isMetafileImage(image)) {
    const svg = new MetafileToSvgRenderer().render(image.data, getImageExtension(image));
    if (svg?.trim()) {
      return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    }
  }

  const mimeType = image.mimeType?.trim() || getMimeType(image);
  return `data:${mimeType};base64,${toBase64(image.data)}`;
}

function resolveImageSvg(image: HmiImage | undefined): string | undefined {
  if (image === undefined || image.data.byteLength === 0) {
    return undefined;
  }

  if (isMetafileImage(image)) {
    return new MetafileToSvgRenderer().render(image.data, getImageExtension(image)) ?? undefined;
  }

  if (image.imageType === HmiImageType.Svg || image.mimeType?.toLowerCase() === "image/svg+xml") {
    return new TextDecoder().decode(image.data);
  }

  return undefined;
}

function isMetafileImage(image: HmiImage): boolean {
  return (
    image.imageType === HmiImageType.Emf ||
    image.imageType === HmiImageType.Wmf ||
    isMetafileMimeType(image.mimeType) ||
    isMetafileExtension(getExtensionFromName(image.name))
  );
}

function isMetafileMimeType(mimeType: string | undefined): boolean {
  if (!mimeType?.trim()) {
    return false;
  }

  const normalized = mimeType.toLowerCase();
  return normalized.includes("emf") || normalized.includes("wmf") || normalized.includes("metafile");
}

function getImageExtension(image: HmiImage): string | undefined {
  switch (image.imageType) {
    case HmiImageType.Emf:
      return ".emf";
    case HmiImageType.Wmf:
      return ".wmf";
    default:
      return getExtensionFromName(image.name);
  }
}

function getExtensionFromName(name: string | undefined): string | undefined {
  if (!name?.trim()) {
    return undefined;
  }

  const index = name.lastIndexOf(".");
  return index >= 0 ? name.substring(index).toLowerCase() : undefined;
}

function isMetafileExtension(extension: string | undefined): boolean {
  return extension === ".emf" || extension === ".wmf";
}

function getMimeType(image: HmiImage): string {
  switch (image.imageType) {
    case HmiImageType.Png:
      return "image/png";
    case HmiImageType.Bmp:
      return "image/bmp";
    case HmiImageType.Jpg:
      return "image/jpeg";
    case HmiImageType.Gif:
      return "image/gif";
    case HmiImageType.Svg:
      return "image/svg+xml";
    case HmiImageType.Emf:
      return "image/x-emf";
    case HmiImageType.Wmf:
      return "image/x-wmf";
    case HmiImageType.Ico:
      return "image/x-icon";
    case HmiImageType.Tif:
      return "image/tiff";
    default:
      return "application/octet-stream";
  }
}

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  for (const value of bytes) {
    binary += String.fromCharCode(value);
  }
  return btoa(binary);
}

function fromBase64(value: string): Uint8Array {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index++) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

function escapeHtml(value: string): string {
  let result = "";
  for (const char of value) {
    switch (char) {
      case "&":
        result += "&amp;";
        break;
      case "\"":
        result += "&quot;";
        break;
      case "'":
        result += "&#39;";
        break;
      case "<":
        result += "&lt;";
        break;
      case ">":
        result += "&gt;";
        break;
      default: {
        const code = char.codePointAt(0) ?? 0;
        result += code >= 160 && code <= 255 ? `&#${code};` : char;
        break;
      }
    }
  }
  return result;
}

class HmiHtmlConvertContext {
  constructor(
    readonly options: HmiHtmlConvertOptions,
    readonly effectiveProperties: HmiEffectivePropertyResolver,
    readonly positionOffsetX = 0,
    readonly positionOffsetY = 0,
    readonly nodeKey?: string,
    readonly faceplateInterfaceValues: ReadonlyMap<string, HmiFaceplateInterfaceValue> = new Map(),
    readonly references = new HmiHtmlReferenceResolver(),
    private readonly svgDefinitionKeys = new Set<string>(),
    private readonly tagPrefix?: string,
  ) {}

  withTagPrefix(tagPrefix: string | undefined): HmiHtmlConvertContext {
    if (this.tagPrefix || !tagPrefix) return this;
    return new HmiHtmlConvertContext(this.options, this.effectiveProperties,
      this.positionOffsetX, this.positionOffsetY, this.nodeKey, this.faceplateInterfaceValues, this.references, this.svgDefinitionKeys, tagPrefix);
  }

  scopeTagName(name: string): string {
    if (!this.tagPrefix) return name;
    const separator = name.indexOf("::");
    if (separator < 0) return this.tagPrefix + name;
    const qualifier = name.slice(0, separator).toUpperCase();
    const localName = name.slice(separator + 2);
    if (qualifier === "@NOTP" || qualifier === "@NOP") return localName;
    if (qualifier === "@NOSP") return this.tagPrefix + localName;
    return name.slice(0, separator + 2) + this.tagPrefix + localName;
  }

  allocateSvgDefinitionKey(item: HmiShapeBase): string {
    let key = (item.name ?? item.id ?? "shape").replace(/[^A-Za-z0-9_-]/g, "-") || "shape";

    // The clip and level gradient share the hmi-fill- prefix.
    const clipSuffix = "-inside-stroke";
    if (this.svgDefinitionKeys.has(key) || this.svgDefinitionKeys.has(key + clipSuffix))
      key += "." + this.svgDefinitionKeys.size;

    this.svgDefinitionKeys.add(key);
    this.svgDefinitionKeys.add(key + clipSuffix);
    return key;
  }

  withSourceFormat(sourceFormat: string | undefined): HmiHtmlConvertContext {
    // Mixed projects can contain Advanced and Unified objects with different omitted defaults.
    const profile = sourceFormat === "TIA WinCC Unified" ? HmiDefaultProfiles.winCcUnifiedV21
      : sourceFormat === "TIA WinCC Advanced/Professional" ? HmiDefaultProfiles.winCcAdvancedV21 : undefined;
    if (profile === undefined || profile === this.effectiveProperties.defaultProfile) return this;
    return new HmiHtmlConvertContext(this.options, new HmiEffectivePropertyResolver(profile),
      this.positionOffsetX, this.positionOffsetY, this.nodeKey, this.faceplateInterfaceValues, this.references, this.svgDefinitionKeys, this.tagPrefix);
  }

  withPositionOffset(offsetX: number, offsetY: number): HmiHtmlConvertContext {
    return new HmiHtmlConvertContext(
      this.options,
      this.effectiveProperties,
      this.positionOffsetX + offsetX,
      this.positionOffsetY + offsetY,
      this.nodeKey,
      this.faceplateInterfaceValues,
      this.references,
      this.svgDefinitionKeys,
      this.tagPrefix,
    );
  }

  withNodeKey(nodeKey: string | undefined): HmiHtmlConvertContext {
    return new HmiHtmlConvertContext(
      this.options,
      this.effectiveProperties,
      this.positionOffsetX,
      this.positionOffsetY,
      nodeKey,
      this.faceplateInterfaceValues,
      this.references,
      this.svgDefinitionKeys,
      this.tagPrefix,
    );
  }

  withFaceplateInterfaceValues(values: readonly HmiFaceplateInterfaceValue[], defaults: readonly HmiFaceplateInterfaceMember[]): HmiHtmlConvertContext {
    const dictionary = new Map<string, HmiFaceplateInterfaceValue>();
    const suppliedNames = new Set<string>();
    for (const value of values) {
      if (!value.name?.trim()) continue;
      const key = ordinalIgnoreCaseKey(value.name); suppliedNames.add(key);
      if (value.tagName?.trim() || value.tagId?.trim() || dictionary.has(key)) continue;
      const parent = value.sourceInterfaceName?.trim()
        ? this.faceplateInterfaceValues.get(ordinalIgnoreCaseKey(value.sourceInterfaceName)) : undefined;
      dictionary.set(key, parent ? { ...parent, name: value.name } : value);
    }
    for (const member of defaults) {
      if (member.isTag || !member.name?.trim()) continue;
      const key = ordinalIgnoreCaseKey(member.name);
      if (suppliedNames.has(key) || dictionary.has(key)) continue;
      dictionary.set(key, { name: member.name, value: member.defaultValue });
    }
    return new HmiHtmlConvertContext(this.options, this.effectiveProperties,
      this.positionOffsetX, this.positionOffsetY, this.nodeKey, dictionary, this.references, this.svgDefinitionKeys, this.tagPrefix);
  }

  tryGetFaceplateInterfaceValue(name: string | undefined): unknown {
    if (!name?.trim()) return undefined;
    return this.faceplateInterfaceValues.get(ordinalIgnoreCaseKey(name))?.value;
  }

}

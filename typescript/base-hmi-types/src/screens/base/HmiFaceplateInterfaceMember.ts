export interface HmiFaceplateInterfaceMember {
  name?: string;
  sourceId?: string;
  connections?: { objectName: string; propertyName: string }[];
  dataType?: string;
  defaultValue?: unknown;
  isTag: boolean;
}

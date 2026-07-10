export interface IndicatorConfig {
  id: string;
  instanceId: string;
  name: string;
  params: Record<string, any>;
  color: string;
  visible: boolean;
}

export interface Story {
  id: string;
  title: string;
  message?: string;
  imageUrl: string;
  link?: string;
  order: number;
  createdAt: number;
}

import { TransferType } from '../types';
import { beijingLocalTemplate } from './beijing-local';
import { beijingOutboundTemplate } from './beijing-outbound';

interface TemplateStepInput {
  name: string;
  description: string;
  sort_order: number;
  requires_evidence: boolean;
}

interface ProcessTemplateInput {
  name: string;
  code: string;
  type: TransferType;
  description: string;
}

export interface TemplateData {
  template: ProcessTemplateInput;
  steps: TemplateStepInput[];
}

export const templates: TemplateData[] = [
  {
    template: {
      name: beijingLocalTemplate.name,
      code: beijingLocalTemplate.code,
      type: beijingLocalTemplate.type,
      description: beijingLocalTemplate.description,
    },
    steps: beijingLocalTemplate.steps,
  },
  {
    template: {
      name: beijingOutboundTemplate.name,
      code: beijingOutboundTemplate.code,
      type: beijingOutboundTemplate.type,
      description: beijingOutboundTemplate.description,
    },
    steps: beijingOutboundTemplate.steps,
  },
];

export { beijingLocalTemplate, beijingOutboundTemplate };

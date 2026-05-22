import { ProcessTemplate, TemplateStep, TransferType } from '../types';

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
  steps: TemplateStepInput[];
}

export const beijingOutboundTemplate: ProcessTemplateInput = {
  name: '北京外迁过户',
  code: 'BJ_OUTBOUND',
  type: 'outbound',
  description: '北京二手车外迁到其他省市的过户流程',
  steps: [
    {
      name: '车辆查验',
      description: '对车辆进行外观、车架号、发动机号等查验',
      sort_order: 1,
      requires_evidence: true,
    },
    {
      name: '拓号照相',
      description: '车辆拓号、照相，制作行驶证照片',
      sort_order: 2,
      requires_evidence: true,
    },
    {
      name: '资料受理',
      description: '提交外迁过户资料，窗口受理审核',
      sort_order: 3,
      requires_evidence: true,
    },
    {
      name: '提取车辆档案',
      description: '提取机动车纸质档案和电子档案',
      sort_order: 4,
      requires_evidence: true,
    },
    {
      name: '临时号牌发放',
      description: '发放临时行驶车号牌',
      sort_order: 5,
      requires_evidence: true,
    },
    {
      name: '买方上牌',
      description: '买方到迁入地车管所办理上牌手续',
      sort_order: 6,
      requires_evidence: true,
    },
  ],
};

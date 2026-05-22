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

export const beijingLocalTemplate: ProcessTemplateInput = {
  name: '北京本市过户',
  code: 'BJ_LOCAL',
  type: 'local',
  description: '北京市范围内二手车过户流程',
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
      description: '提交过户资料，窗口受理审核',
      sort_order: 3,
      requires_evidence: true,
    },
    {
      name: '选号换牌',
      description: '选取新车牌号，更换机动车号牌',
      sort_order: 4,
      requires_evidence: true,
    },
    {
      name: '领取新行驶证',
      description: '领取新的机动车行驶证',
      sort_order: 5,
      requires_evidence: true,
    },
    {
      name: '领取登记证书',
      description: '领取变更后的机动车登记证书',
      sort_order: 6,
      requires_evidence: true,
    },
  ],
};

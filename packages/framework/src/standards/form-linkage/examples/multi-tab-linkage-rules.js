import { ACTION, SCOPE } from '../types'

/**
 * 示例：
 * - tab-basic.form-a.productType 影响 tab-basic.form-b.rate(required/disabled)
 * - tab-basic.form-a.hasGuarantor 影响 tab-credit.form-c.guarantorName(visible/required)
 * - tab-credit.form-d.creditLevel 反向影响 tab-basic.form-b.approvalPath(options)
 */
export const multiTabLinkageRules = [
  {
    id: 'basicProductTypeToRate',
    scope: SCOPE.TAB,
    from: { tabId: 'tab-basic', formId: 'form-a', field: 'productType' },
    to: [
      {
        formId: 'form-b',
        field: 'rate',
        action: ACTION.SET_REQUIRED,
        compute: (payload) => payload.value === 'LOAN'
      },
      {
        formId: 'form-b',
        field: 'rate',
        action: ACTION.SET_DISABLED,
        compute: (payload) => payload.value !== 'LOAN'
      }
    ]
  },
  {
    id: 'basicHasGuarantorToCreditTab',
    scope: SCOPE.PAGE,
    from: { tabId: 'tab-basic', formId: 'form-a', field: 'hasGuarantor' },
    to: [
      {
        tabId: 'tab-credit',
        formId: 'form-c',
        field: 'guarantorName',
        action: ACTION.SET_VISIBLE,
        compute: (payload) => payload.value === true
      },
      {
        tabId: 'tab-credit',
        formId: 'form-c',
        field: 'guarantorName',
        action: ACTION.SET_REQUIRED,
        compute: (payload) => payload.value === true
      }
    ]
  },
  {
    id: 'creditLevelBackToBasicOptions',
    scope: SCOPE.PAGE,
    from: { tabId: 'tab-credit', formId: 'form-d', field: 'creditLevel' },
    to: [
      {
        tabId: 'tab-basic',
        formId: 'form-b',
        field: 'approvalPath',
        action: ACTION.SET_OPTIONS,
        compute: (payload) => {
          if (payload.value === 'A') {
            return [{ label: '快速审批', value: 'FAST' }, { label: '标准审批', value: 'NORMAL' }]
          }
          return [{ label: '风控复核', value: 'RISK' }, { label: '人工会签', value: 'MANUAL' }]
        }
      }
    ]
  }
]

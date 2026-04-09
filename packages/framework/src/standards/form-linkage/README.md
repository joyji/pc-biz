# Form Linkage Standard Module

该模块用于“多 Tab / 多 Form / 跨 Form / 跨 Tab”场景下的联动复用。

## 设计目标

- 页面级单一数据源：`tabId -> formId -> fieldKey`
- 规则 DSL 驱动，避免页面内散落 watch 链
- 支持 self / tab / page 三种联动作用域
- 支持懒加载 Tab 的联动回放
- 支持循环触发保护（maxDepth）

## 文件结构

- `types.js`：作用域与动作枚举
- `store.js`：页面级状态仓库 `createPageFormModelStore`
- `runtime.js`：规则执行器 `createLinkageRuntime`
- `useFormLinkage.js`：Vue 组合式封装
- `examples/multi-tab-linkage-rules.js`：跨 Tab/跨 Form 示例规则

## 规则格式

```js
{
  id: 'rule-id',
  scope: 'self' | 'tab' | 'page',
  from: { tabId, formId, field },
  when?: (payload, store) => boolean,
  to: [
    {
      // self: 只需 field
      // tab: 需 formId + field
      // page: 需 tabId + formId + field
      action: 'setValue' | 'clearValue' | 'setVisible' | 'setDisabled' | 'setRequired' | 'setOptions' | 'triggerValidate',
      value?: any,
      compute?: (payload, store) => any,
      when?: (payload, store) => boolean
    }
  ]
}
```

## 在页面中使用（示意）

```js
import { useFormLinkage } from '@/standards/form-linkage'
import { multiTabLinkageRules } from '@/standards/form-linkage/examples/multi-tab-linkage-rules'

const basicFormA = useFormLinkage({
  pageId: 'customer-apply',
  tabId: 'tab-basic',
  formId: 'form-a',
  fields: {
    productType: '',
    hasGuarantor: false
  },
  rules: multiTabLinkageRules
})

// 字段变化
basicFormA.setFieldValue('productType', 'LOAN')
```

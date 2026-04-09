/**
 * 表单联动规则文档类型（JSDoc 约定）
 * Scope: self | tab | page
 * Action: setValue | clearValue | setVisible | setDisabled | setRequired | setOptions | triggerValidate
 */

export const SCOPE = {
  SELF: 'self',
  TAB: 'tab',
  PAGE: 'page'
}

export const ACTION = {
  SET_VALUE: 'setValue',
  CLEAR_VALUE: 'clearValue',
  SET_VISIBLE: 'setVisible',
  SET_DISABLED: 'setDisabled',
  SET_REQUIRED: 'setRequired',
  SET_OPTIONS: 'setOptions',
  TRIGGER_VALIDATE: 'triggerValidate'
}

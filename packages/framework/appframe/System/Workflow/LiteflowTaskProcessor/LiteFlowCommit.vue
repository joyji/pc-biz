<!--
 * @Author: rhuang
 * @Date: 2022-05-07 14:23:04
 * @LastEditTime: 2023-12-08 10:37:57
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description:
-->
<template>
<component :is='render'></component>
</template>
<script setup lang="jsx">
import { Fieldset } from "@amix/components"

import EmbedBlock from '@/framework/embedblock';
const { _prefix } = inject('GLOBAL_CONFIG', {})
let _this  = getCurrentInstance().proxy;
const props = defineProps({
  param: Object,
  refresh: Function,
})
const attrs = useAttrs()
const state = reactive({
  spinning: false,
  links: [],
  fieldSets: [],
  desc: {},
  submitState: false,
  abandonState: false
})

onMounted(() => {
  Promise.all(
    [_this.$rest.get('/workflow/liteFlow/procInst/' + props.param.result.taskId),
      _this.$rest.get('/workflow/liteFlow/resources/group/' + props.param.ProcDefKey)]).then(res => {
    state.links = res && res[1].Link
    state.fieldSets = res && res[1].Fieldset
    state.desc = res[0]
  }).catch(e => {
    _this.$Modal.error({
      title: langData.base.appframe.system.getProcessDataFailed,
      content: e.message
    })
  })
})
const voeDown = () => {
  const params = {
    taskId: props.param.result.taskId,
    comment: getSubRegionComponent().value
  }
  if (getSubRegionComponent().value) {
    state.abandonState = true

    _this.$rest.post('/workflow/liteFlow/reject', {}, {
      data: _this.$utils.param(params, true),
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
        'X-Requested-With': 'XMLHttpRequest'
      }
    })
      .then(() => {
        _this.$Modal.success({
          message: langData.base.appframe.system.processRejected
        })
        _this.$flexTabs.close(props.param.__id)
        props.refresh(props.param.param.__id)
      })
  } else {
    _this.$Message.error(langData.base.appframe.system.pleaseFillOutSign)
    state.abandonState = false
  }
}

const handleSubmit = () => {
  const re = getSubRegionComponent().value
  const params = {
    taskId: props.param.result.taskId,
    comment: getSubRegionComponent().value
  }
  if (getSubRegionComponent().value) {
    state.submitState = true

    _this.$rest.post('/workflow/liteFlow/commit', {}, {
      data: _this.$utils.param(params, true),
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
        'X-Requested-With': 'XMLHttpRequest'
      }
    })
      .then(result => {
        if (result !== null) {
          _this.$Modal.info({
            title: langData.base.appframe.system.submitResults,
            content: langData.base.appframe.system.submittedSuccessful
          })
        } else {
          _this.$Modal.info({
            title: langData.base.appframe.system.submitResults,
            content: langData.base.appframe.system.submitFail
          })
        }
        _this.$flexTabs.close(props.param.__id)
        props.refresh(props.param.param.__id)
      })
  } else {
    _this.$Message.error(langData.base.appframe.system.pleaseFillOutSign)
    state.submitState = false
  }
}
const _fieldSetReady = (id, instance) => {
  _this.instance[id] = instance
}
const getSubRegionComponent = (id) => {
  return _this.instance[id]
}
const render = () => {
  return (
        <Spin spinning={state.spinning}>
            <div class={`${_prefix}-workflow-procd`}>
                <div class={`${_prefix}-workflow-procd-desc`}>
                    <div class={`${_prefix}-workflow-procd-border`}>{ }</div>
                    <div class={`${_prefix}-workflow-procd-links`}>
                        {
                            state.links.sort((a, b) => a.sortCode - b.sortCode).map(link => {
                              return (
                                    <a
                                        key={link.resourceId}
                                        style={{ style: link.style }}
                                    >
                                        <Icon type={link.icon || ''} />
                                        {link.name}
                                    </a>
                              )
                            })
                        }
                    </div>
                    <div class={`${_prefix}-workflow-procd-desc-header`}>
                        <div class={`${_prefix}-workflow-procd-desc-header-title`}>
                            {langData.base.appframe.system.processStarted}
                        </div>
                        <div class={`${_prefix}-workflow-procd-desc-header-value`}>
                            <span>{langData.base.appframe.system.examinationAndApprovalNo}{state.desc.procId}</span>
                            <span>{langData.base.appframe.system.processOriginator}{state.desc.sponsorName + ' (' + state.desc.createdBy + ')'}</span>
                            <span>{langData.base.appframe.system.startTime}{state.desc.startTime}</span>
                        </div>
                    </div>
                </div>
                <div class={`${_prefix}-workflow-procd-blocks`}>
                    {
                        state.fieldSets.sort((a, b) => a.sortCode - b.sortCode).map(fieldSet => {
                          return (
                                <Fieldset
                                    key={fieldSet.resourceId}
                                    legend={fieldSet.name}
                                    icon={fieldSet.icon || ''}
                                    style={{ style: fieldSet.style }}
                                    expanded={fieldSet.isExpanded === 'Y'}
                                >
                                    <EmbedBlock
                                        {...props}
                                        {...attrs}
                                        readOnly={fieldSet.right === 'Readonly'}
                                        url={fieldSet.action}
                                        getSubRegionComponent={getSubRegionComponent}
                                        ready={(instance) => _fieldSetReady(fieldSet.id, instance)}
                                    />
                                </Fieldset>
                          )
                        })
                    }
                </div>
                <div class={`${_prefix}-workflow-procd-operators`}>
                    <div>
                        <Button disabled={state.submitState} onClick={handleSubmit} type='primary'>{langData.base.appframe.system.submitAnApplication}</Button>
                        <Button disabled={state.abandonState} onClick={voeDown} type='danger'>{langData.base.appframe.system.processWaste}</Button>
                    </div>
                </div>
            </div>
        </Spin>
  )
}
</script>
<style lang="less">
@import url('./style/index.less');
</style>

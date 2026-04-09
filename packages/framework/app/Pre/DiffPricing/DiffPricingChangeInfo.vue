 <template>
  <component :is='_renderDiffPricingChangeInfo'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo, Notify, rest} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps(['id','readOnly'])

_this.roId = props.id

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
}

const formReady = (voInfo) => {
  _this.voInfo = voInfo
  if (!props.readOnly){
    _this.voInfo.setValueReadonly('changedDate',false);
    _this.voInfo.setValueReadonly('changedReason',false);
  }
}
const saveDiffPricingChangeInfo = (cb) => {
    return new Promise((resolve, reject) => {
          _this.voInfo.saveData((err, values) => {
            if (err) {
              reject({passed: false, message: '基本信息保存失败'})
            } else {
              // _this.$refresh()
              resolve({passed: true})
            }
          }).catch(err => {
            if(err){
              reject({passed: false, message: err.message || '基本信息保存失败'})
            }else{
              reject({passed: false, message: '基本信息保存失败'})
            }
          })
    });
}
const refresh = () =>{
  return _this.voInfo.refresh()
}
const _renderDiffPricingChangeInfo = () => {
  return (
      <DetailInfo
          dataFormId="diffpricing-ChangedInfo"
          dataReady={dataReady}
          formReady={formReady}
          params={{id: props.id}}
          saveMessageEnable={false}
          reading={props.readOnly}
          contextPath={'pre'}
      />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  saveDiffPricingChangeInfo,
  refresh
})
</script>
<style lang='less'>

</style>

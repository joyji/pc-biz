 <template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo, Notify, rest} from "@amix/components"

let _this  = getCurrentInstance().proxy
const props = defineProps(['id','readOnly','procId','updateVersion'])

_this.roId = props.id

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setValue('procId',props.procId)
}

const saveDiffPricingApplyReason = (cb) => {
  debugger;
    return new Promise((resolve, reject) => {
      _this.voInfo.validate(error => {
        if (!error) {
          _this.voInfo.saveData((err, values) => {
            if (err) {
              reject({passed: false, message: '基本信息保存失败'})
            } else {
              // _this.$refresh()
              resolve({passed: true})
              props.updateVersion();
            }
          }).catch(err => {
            if(err){
              reject({passed: false, message: err.message || '基本信息保存失败'})
            }else{
              reject({passed: false, message: '基本信息保存失败'})
            }
          })
        }else{
          _this.$Message.error('请完善信息后提交');
        }
      });
    });
}

const saveInfoWithOutValidate = (cb) => {
  return new Promise((resolve, reject) => {
    _this.voInfo.saveWithoutValidate();
    resolve({passed: true})
  });
}


const formReady = (voInfo) => {
  _this.voInfo = voInfo;

  _this.voInfo.setItemOnChange('applyPrice', (val) => applyPriceOnChange(val));
}

const applyPriceOnChange = (value) => {
  if(value > 0) return
  _this.voInfo.setValue('applyPrice', Math.abs(value));
}


const _render = () => {
  return (
      <DetailInfo
          dataFormId="diffpricing-DiffPricingDetailApply"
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
  saveDiffPricingApplyReason,
  saveInfoWithOutValidate,

})
</script>
<style lang='less'>

</style>

 <template>
  <component :is='_renderBrandControlMaintenanceInfo'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps(['id','readOnly','brandValidateIsRequired','brandValidateIsRequired','compareId','compareL','compareR','showDiff'])

_this.roId = props.id

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  props.brandValidateIsRequired()
}
const refresh = () =>{
  _this.voInfo.refresh();
}
const saveInfo = (cb) => {
    return new Promise((resolve, reject) => {
      _this.voInfo.validate(error => {
        if (!error) {
          _this.voInfo.saveData((err, values) => {
            if (err) {
              reject({passed: false, message: '品牌控制维度保存失败'})
            } else {
              // _this.$refresh()
              resolve({passed: true})
            }
          }).catch(err => {
            if(err){
              reject({passed: false, message: err.message || '品牌控制维度保存失败'})
            }else{
              reject({passed: false, message: '品牌控制维度保存失败'})
            }
          })
        }else{
          _this.$Message.error('请完善品牌控制维度后提交');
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
const setRequiredFlag = (flag) => {
  _this.voInfo.setItemRequired('brandControlMaintenance',flag)
}


const _renderBrandControlMaintenanceInfo = () => {
  return (
      <DetailInfo
          dataFormId="diffpricing-BrandControlMaintenanceInfo"
          dataReady={dataReady}
          params={{id: props.id}}
          saveMessageEnable={false}
          reading={props.readOnly}
          contextPath={'pre'}
          compareL={props.compareL}
          compareR={props.compareR}
          compareId={props.compareId}
          showDiff={props.showDiff}
          enableTotal
      />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  saveInfo,
  saveInfoWithOutValidate,
  setRequiredFlag,
  refresh
})
</script>
<style lang='less'>

</style>

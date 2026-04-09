 <template>
  <component :is='_renderDiffPricingChangeContraintInfo'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo, Notify, rest} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps(['id','readOnly','compareL','compareR','compareId','showDiff'])

_this.roId = props.id

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
}

const formReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setItemTemplate('financingDurationStart',(text)=>{
    return <div style={{display:'flex'}}>
      <NumberRangeInput value={text} changeValue={text} readOnly={props.readOnly}/>
    </div>
  })
  _this.voInfo.setItemTemplate('effectiveDate',(text)=>{
    return <div style={{display:'flex'}}>
      <DateRangePicker value={text} readOnly={props.readOnly}/>
    </div>
  })
  
}

const refresh = () =>{
  _this.voInfo.refresh()
}
const getVoInfo = () => {
  return _this.voInfo;
}
const _renderDiffPricingChangeContraintInfo = () => {
  return (
      <div key={props.id}>
      <DetailInfo
          dataFormId="diffpricing-ChangeContraintInfo"
          dataReady={dataReady}
          formReady={formReady}
          params={{id: props.id}}
          saveMessageEnable={false}
          reading={props.readOnly}  
          compareL={props.compareL}
          compareR={props.compareR}
          compareId={props.compareId}
          showDiff={props.showDiff}
          contextPath={'pre'}
      />
      </div>
  )
}
defineExpose({
  // 暴露方法供父组件调用
  refresh,
  getVoInfo,
})
</script>
<style lang='less'>

</style>

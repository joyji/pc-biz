<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>
import {Fieldset, DataTablePicker} from "@amix/components";
import {useAppStore} from "@/stores/app";
import EquipChangeDescription from "./EquipChangeDescription.vue";
import EquipInfoBefore from "./EquipInfoBefore.vue";
import EquipInfoAfter from "./EquipInfoAfter.vue";
import EquipPriceBefore from "./EquipPriceBefore.vue";
import EquipPriceAfter from "./EquipPriceAfter.vue";
import EquipChangeDocList from "./EquipChangeDocList.vue";

const equipChangeDescription = ref({});
const equipInfoAfter = ref({});
const equipInfoBefore = ref({});
const equipPriceAfter = ref({});
const equipPriceBefore = ref({});


const _this = getCurrentInstance().proxy;
const store = useAppStore();
const props = defineProps(['param','readOnly']);
const state = reactive({
  equipmentTypeItems: [],
  classifyLevelTwoItems: [],
  classifyLevelThreeItems: [],
  classifyLevelFourItems: [],
  params: {
    ...props
  }
});
const flag={
  status:false
}
onMounted(() => {
  console.log(props.param.workflowTask.taskDefKey)
})

const getAllData=()=>{
  const result={}
  const descData=equipChangeDescription.value.getData();
  const infoDataAfter=equipInfoAfter.value.getData();
  const priceDataAfter=equipPriceAfter.value.getData();
  result.descData=descData;
  result.infoDataAfter=infoDataAfter;
  result.priceDataAfter=priceDataAfter;
  result.equipId=props.param.equipId
  result.recordId=props.param.recordId
  return result
}
const descFormReady = (voInfo) => {
  _this.descVoInfo = voInfo;
}
const descDataReady = (voInfo) => {
  _this.descVoInfo = voInfo;
}
const equipInfoFormReady = (voInfo) => {
  _this.equipInfoVoInfo = voInfo;
}
const priceFormReady = (voInfo) => {
  _this.priceVoInfo = voInfo;
}

const validate = (cb)=>{
  _this.descVoInfo.validate(err=>{
    if(!err){
      _this.equipInfoVoInfo.validate(er=>{
        if(!er){
          _this.priceVoInfo.validate(e=>{
            if (!e){
              cb&&cb()
            }else {
              _this.$Message.warn('必输项未填写，请检查！')
            }
          })
        }else{
          _this.$Message.warn('必输项未填写，请检查！')
        }
      })
    }else{
      _this.$Message.warn('必输项未填写，请检查！')
    }
  })
}

const render = () => {
  return (
      <div>
        <Fieldset legend={'变更详情'} showArrow={true}>
          <EquipChangeDescription
            params={{recordId: props.param.recordId}}
            formReady={descFormReady}
            dateReady={descDataReady}
            ref={equipChangeDescription}
            readOnly={props.param.readOnly}
            taskDefKey = {props.param.workflowTask.taskDefKey}
          />
        </Fieldset>
        <Fieldset legend={'基本信息'} showArrow={true}>
          <Row>
            <Col span={12} class={'colLeft'}>
              <div>变更前</div>
              <EquipInfoBefore
                  params={{equipId: props.param.equipId,recordId: props.param.recordId}}
                  ref={equipInfoBefore}
                  readOnly={props.param.workflowTask.readOnly}
                  taskDefKey = {props.param.workflowTask.taskDefKey}
              />
            </Col>
            <Col span={12} class={'colRight'}>
              <div>变更后</div>
              <EquipInfoAfter
                params={{recordId: props.param.recordId}}
                workflowTask = {props.param.workflowTask}
                readOnly={props.param.readOnly}
                taskDefKey = {props.param.workflowTask.taskDefKey}
                formReady={equipInfoFormReady}
                ref={equipInfoAfter}
              />
            </Col>
          </Row>
          </Fieldset>
        <Fieldset legend={'价值信息'} showArrow={true}>
          <Row>
            <Col span={12} class={'colLeft'}>
              <div>变更前</div>
              <EquipPriceBefore
                params={{equipId: props.param.equipId,recordId: props.param.recordId}}
                readOnly={props.param.readOnly}
                ref={equipPriceBefore}
                taskDefKey = {props.param.workflowTask.taskDefKey}
              />
            </Col>
            <Col span={12}  class={'colRight'}>
              <div>变更后</div>
              <EquipPriceAfter
                params={{recordId: props.param.recordId}}
                readOnly={props.param.readOnly}
                workflowTask = {props.param.workflowTask}
                ref={equipPriceAfter}
                taskDefKey = {props.param.workflowTask.taskDefKey}
                formReady={priceFormReady}
              />
            </Col>
          </Row>
        </Fieldset>
        <Fieldset  showArrow={true}>
          <EquipChangeDocList  readOnly={props.param.readOnly} params={{equipId:props.param.equipId,procId:props.param.procId}} taskDefKey = {props.param.workflowTask.taskDefKey} param = {props.param}>
          </EquipChangeDocList>
        </Fieldset>
      </div>


  );
};
// defineExpose({ saveInfo, saveDataWithoutValidate, applyProcess, applyStartProgress });

defineExpose({
  getAllData,
  validate:validate
})
</script>

<style lang="less"></style>

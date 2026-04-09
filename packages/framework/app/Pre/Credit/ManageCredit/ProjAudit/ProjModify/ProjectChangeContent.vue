<template>
  <component :is='_renderdetail'></component>
</template>
<script lang="jsx" setup>

import ChangeBaseInfo from "./ChangeContent/ChangeBaseInfo.vue"
import ChangeGuarenteeInformationInfo from "./ChangeContent/ChangeGuarenteeInformationInfo.vue"
import ChangeLeaseList from './ChangeContent/ChangeLeaseList.vue';
import ChangeCommercialConditionInfo from './ChangeContent/ChangeCommercialConditionInfo.vue'
import ChangeSupplierInfo from './ChangeContent/ChangeSupplierInfo.vue'
import { nextTick } from 'vue';
let _this  = getCurrentInstance().proxy
const props = defineProps(["param","readOnly"])
const state = reactive({
  refresh:false
})

_this.changeBaseInfoCompareId = Math.uuid()
_this.changeGuarenteeInformationInfoId = Math.uuid()
_this.changeLeaseListId = Math.uuid()
_this.changeLeaseListCompareId = Math.uuid()
_this.changeLeaseInfoCompareId = Math.uuid()

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
}
const setChangeBaseInfoReady = ()=>{
  state.changeBaseInfoReady = true;
}
const setChangeGuarenteeInformationInfoReady = () =>{
  state.changeGuarenteeInformationInfoReady = true
}
const setChangeLeaseListReady = ()=>{
  state.changeLeaseListReady = true;
}

const baseInfoDataReady = (baseInfo) => {
  state.bizType = baseInfo.getValue("bizType")
  state.bizDirectionBig = baseInfo.getValue('bizDirectionBig')
  state.showSupply = ['DIRECT_LEASE_MOV_DOM','DIRECT_LEASE_MOV_EXT','DIRECT_LEASE_IMMOV','FORMAL_BACK_LEASE_INVOICE','FORMAL_BACK_LEASE_NON_INVOICE'].includes(baseInfo.getValue("bizType"))
}
const refresh = async () => {
  state.refresh = true;
  let res=await _this.$rest.post('/credit/queryChangeContent',
      {beforeProjManageId:props.param.beforeProjManageId, projManageId:props.param.projManageId},undefined,"pre")
  if(res.code==='00000000'){
    let showfiledSetList= res.data
    //基本信息
    state.showChangeBaseInfo = showfiledSetList.includes('ChangeBaseInfo')
    console.log(state.showChangeBaseInfo)
  }
  state.refresh = false
 }

onMounted(async()=>{
  let res=await _this.$rest.post('/credit/queryChangeContent',
      {beforeProjManageId:props.param.beforeProjManageId, projManageId:props.param.projManageId},undefined,"pre")
  if(res.code==='00000000'){
    let showfiledSetList= res.data
    //基本信息
    state.showChangeBaseInfo = showfiledSetList.includes('ChangeBaseInfo')
    console.log(state.showChangeBaseInfo)
  }
})

const _renderdetail = () => {
  if(state.refresh){
    return null
  }
  return <div>
    <div>
      {<div style={{opacity:state.showChangeBaseInfo?1:0,height:state.showChangeBaseInfo?'':0}}><Fieldset legend="项目申请信息" lazy={true}>
        <Row class="ro-diff-container">
          <Col span={12} class={'colLeft'}>
            <div className="ro-diff-title">变更前</div>
            <ChangeBaseInfo
                ref={instance => _this.changeBaseInfoBefore = instance}
                projManageId={props.param.beforeProjManageId}
                reading={true}
                compareL={true}
                compareId={_this.changeBaseInfoCompareId}
                setChangeBaseInfoReady={setChangeBaseInfoReady}
            />
          </Col>
          <Col span={12} class={'colRight'}>
            <div className="ro-diff-title">变更后</div>
            {state.changeBaseInfoReady&&
              <ChangeBaseInfo
                ref={instance => _this.changeBaseInfoAfter = instance}
                projManageId={props.param.projManageId}
                reading={true}
                compareR={true}
                compareId={_this.changeBaseInfoCompareId}
                showDiff={true}
                baseInfoDataReady={baseInfoDataReady}
            />
            }
           
          </Col>
        </Row>
      </Fieldset></div>}
      {(state.changeBaseInfoReady&&state.bizType)?state.showSupply?<>
        <Fieldset legend={'供应商信息'} lazy={true}>
          <Fieldset legend="变更前">
          <ChangeSupplierInfo
          reading={true}
          param = {{
            projManageId:props.param.beforeProjManageId,
            bizType : state.bizType,
            bizDirectionBig:state.bizDirectionBig,
            changeContent:'Y',
               }}/>
              </Fieldset>
              <Fieldset legend="变更后">
          <ChangeSupplierInfo 
          reading={true}
          param = {{
            projManageId : props.param.projManageId, 
            bizType : state.bizType,
            bizDirectionBig:state.bizDirectionBig,
            changeContent:'Y',
               }}/>
              </Fieldset>
        </Fieldset>
        </>
        : <>  
        {state.bizType&&
          <Fieldset legend={'租赁物信息'} lazy={true}>
            <Fieldset legend="变更前">
              <ChangeLeaseList
                ref={instance => _this.afterLeaseList = instance}
                reading={true}
                param={{
                  projManageId: props.param.beforeProjManageId,
                  relationType: 'proj',
                  relationId: props.param.beforeProjManageId,
                  bizDirectionBig: state.bizDirectionBig,
                  bizType: state.bizType,
                }} 
                compareL={true}
                compareListId={_this.changeLeaseListCompareId}
                compareInfoId={_this.changeLeaseInfoCompareId}
                setChangeLeaseListReady={setChangeLeaseListReady}
                />
            </Fieldset>
            <Fieldset legend="变更后">
              {state.changeLeaseListReady
              &&
              <ChangeLeaseList
                ref={instance => _this.beforeLeaseList = instance}
                reading={true}
                param={{
                  projManageId: props.param.projManageId,
                  relationType: 'proj',
                  relationId: props.param.projManageId,
                  bizDirectionBig: state.bizDirectionBig,
                  bizType: state.bizType,
                }} 
                compareR={true}
                showDiff={true}
                compareListId={_this.changeLeaseListCompareId}
                compareInfoId={_this.changeLeaseInfoCompareId}
                />
              }
              
            </Fieldset>
          </Fieldset>
        }
        {state.bizType&&
        <Fieldset legend={'商务条件'} lazy={true}>
          <ChangeCommercialConditionInfo 
          reading={state.readOnly}
          param = {{ 
            beforeProjManageId:props.param.beforeProjManageId,
            projManageId : props.param.projManageId, 
            bizType : state.bizType,
            relationType:'proj',
            beforeRelationId:props.param.beforeProjManageId,
            relationId:props.param.projManageId,
            }}/>
        </Fieldset>}
        </>:''
      }
      <Fieldset legend="担保信息" lazy={true}>
        <Fieldset legend="变更前">
          <ChangeGuarenteeInformationInfo
              ref={instance => _this.changeGuarenteeInformationInfoBefore = instance}
              projManageId={props.param.beforeProjManageId}
              readOnly={true}
              compareL={true}
              compareId={_this.changeGuarenteeInformationInfoId}
              setChangeGuarenteeInformationInfoReady={setChangeGuarenteeInformationInfoReady}
          />
        </Fieldset>
        <Fieldset legend="变更后">
          {state.changeGuarenteeInformationInfoReady&&
          <ChangeGuarenteeInformationInfo
              ref={instance => _this.changeGuarenteeInformationInfoAfter = instance}
              projManageId={props.param.projManageId}
              readOnly={true}
              compareR={true}
              compareId={_this.changeGuarenteeInformationInfoId}
              showDiff={true}
          />}
        </Fieldset>
      </Fieldset>
    </div>
  </div>
}
defineExpose({
  refresh
})
</script>
<style lang="less">
</style>

<template>
  <component :is='_renderdetail'></component>
</template>

<script lang="jsx" setup>

import DiffPricingBaseInfo from "./DiffPricingBaseInfo"
import DiffPricingApplyReason from "./DiffPricingApplyReason"
import DiffPricingContraintInfo from "./DiffPricingContraintInfo"
import ProductList from "./ProductList"
import BrandList from "./BrandList"
import DiffPricingChangeInfo from "./DiffPricingChangeInfo.vue";
import SupplierList from "./SupplierList.vue";
import BrandControlMaintenanceInfo from "./BrandControlMaintenanceInfo.vue";
import SupplierControlMaintenanceInfo from "./SupplierControlMaintenanceInfo.vue";
import {cache} from '@amix/tools';

let _this  = getCurrentInstance().proxy
const props = defineProps(["param","readOnly","getSubRegionComponent"])
const state = reactive({
  isChangedAcc : null,
  brandControl:false,
  supplierControl:false,
  readOnly:false,
  isHis:true,
  hasRoles:cache.getUser().roles.filter(item => ['R0506','R0507','R0508'].includes(item.code)).length,
})


const dataReady = (voInfo) => {
  _this.voInfo = voInfo
}

const setIsChangedAcc = (value) => {
  state.isChangedAcc = value;
}

const saveAll = () => {
  if (state.hasRoles <=0 && (props.param.workflowTask?.taskDefKey === "DifferentiatedPriceApply_01" || props.param.workflowTask?.taskDefKey === "DifferentiatedPriceChangeApply_01")){
    return  new Promise((resolve, reject) => {
      Promise.all([
        _this.diffPricingChangeInfo && props.param.isChange === 'Y' && _this.diffPricingChangeInfo.saveDiffPricingChangeInfo(),
        _this.diffPricingBaseInfo.saveDiffPricingBaseInfo(),
        _this.diffPricingApplyReason.saveDiffPricingApplyReason()
      ])
          .then(res => {
            if (res && res.length > 0) {
              res.map(item => {
                if (item && !item.passed) {
                  _this.$Message.error(item.message || '保存失败');
                  reject('保存失败');
                }
              })
            }
            _this.$Message.success('保存成功');
            resolve(res);

          }).catch(err => {
        _this.$Message.error(err.message || '保存失败');
        reject(err);
      })
    });
  }
  return  new Promise((resolve, reject) => {
    Promise.all([
      _this.diffPricingChangeInfo && props.param.isChange === 'Y' && _this.diffPricingChangeInfo.saveDiffPricingChangeInfo(),
      _this.brandControlMaintenanceInfo && _this.brandControlMaintenanceInfo.saveInfo(),
      _this.supplierControlMaintenanceInfo && _this.supplierControlMaintenanceInfo.saveInfo(),
      _this.diffPricingBaseInfo.saveDiffPricingBaseInfo(),
      _this.diffPricingContraintInfo.saveDiffPricingContraintInfo(),
      _this.diffPricingApplyReason.saveDiffPricingApplyReason()
    ])
    .then(res => {
      if (res && res.length > 0) {
        res.map(item => {
          if (item && !item.passed) {
            _this.$Message.error(item.message || '保存失败');
            reject('保存失败');
          }
        })
      }
      _this.$Message.success('保存成功');
      resolve(res);

    }).catch(err => {
      _this.$Message.error(err.message || '保存失败');
      reject(err);
    })
  });
}

const saveOnlyValidateBaseInfo =() => {
  if (state.hasRoles <=0 && (props.param.workflowTask.taskDefKey === "DifferentiatedPriceApply_01" || props.param.workflowTask.taskDefKey === "DifferentiatedPriceChangeApply_01") ){
    return  new Promise((resolve, reject) => {
      Promise.all([
        _this.diffPricingChangeInfo && props.param.isChange === 'Y' && _this.diffPricingChangeInfo.saveDiffPricingChangeInfo(),
        _this.diffPricingBaseInfo.saveDiffPricingName(),
        _this.diffPricingApplyReason.saveInfoWithOutValidate()
      ])
          .then(res => {
            if (res && res.length > 0) {
              res.map(item => {
                if (item && !item.passed) {
                  _this.$Message.error(item.message || '保存失败');
                  reject('保存失败');
                }
              })
            }
            _this.$Message.success('保存成功');
            resolve(res);

          }).catch(err => {
        _this.$Message.error(err.message || '保存失败');
        reject(err);
      })
    });
  }


  return  new Promise((resolve, reject) => {
    Promise.all([
      _this.diffPricingChangeInfo && props.param.isChange === 'Y' && _this.diffPricingChangeInfo.saveDiffPricingChangeInfo(),
      _this.brandControlMaintenanceInfo && _this.brandControlMaintenanceInfo.saveInfoWithOutValidate(),
      _this.supplierControlMaintenanceInfo && _this.supplierControlMaintenanceInfo.saveInfoWithOutValidate(),
      _this.diffPricingBaseInfo.saveDiffPricingName(),
      _this.diffPricingContraintInfo.saveDiffPricingContraintInfoWithOutValidate(),
      _this.diffPricingApplyReason.saveInfoWithOutValidate()
    ])
    .then(res => {
      if (res && res.length > 0) {
        res.map(item => {
          if (item && !item.passed) {
            _this.$Message.error(item.message || '保存失败');
            reject('保存失败');
          }
        })
      }
      _this.$Message.success('保存成功');
      resolve(res);

    }).catch(err => {
      _this.$Message.error(err.message || '保存失败');
      reject(err);
    })
  });  
}

const refreshDiffPricingApplyFlowChangeInfo=()=>{
  const diffPricingApplyFlowChangeInfo=  props.getSubRegionComponent("DiffPricingApplyFlowChangeInfo");
  diffPricingApplyFlowChangeInfo&&diffPricingApplyFlowChangeInfo.refresh()
}
const updateVersion = () =>{
  const id = props.param.id;
  _this.$rest.get(`/pre/diffPricing/updateVersion/${id}`).then().catch(error => {
    _this.$Message.error(error.message||'升版失败')
  }) 
}


const setBrandControlMaintenanceInfoRequired = (flag) => {
  state.brandControl = flag;
  brandValidateIsRequired();
}

const brandValidateIsRequired = () => {
  _this.brandControlMaintenanceInfo &&_this.brandControlMaintenanceInfo.setRequiredFlag(state.brandControl);
}


const setSupplierControlMaintenanceInfoRequired = (flag) => {
  state.supplierControl = flag;
  supplierValidateIsRequired();
}

const supplierValidateIsRequired = () => {
  _this.supplierControlMaintenanceInfo &&_this.supplierControlMaintenanceInfo.setRequiredFlag(state.supplierControl);
}

// ContractTerminateChangeAgreement
const _renderdetail = () => {
  ;
  if ((props.param.record?.type !== 'undefined' && props.param.record?.type === '2') ){
    state.isHis = false;
  }
  state.readOnly = props.readOnly;
  if (state.hasRoles <=0 && (state.isHis && (props.param.workflowTask?.taskDefKey === "DifferentiatedPriceApply_01" || props.param.workflowTask?.taskDefKey === "DifferentiatedPriceApply_02"|| props.param.workflowTask?.taskDefKey === "DifferentiatedPriceApply_03"
      || props.param.workflowTask?.taskDefKey === "DifferentiatedPriceChangeApply_01" || props.param.workflowTask?.taskDefKey === "DifferentiatedPriceChangeApply_02"|| props.param.workflowTask?.taskDefKey === "DifferentiatedPriceChangeApply_03")
      && (props.param.workflowTask?.finishTime === '' || props.param.workflowTask?.finishTime === null ))){
    return <div>
      <div style={{height: '12px', background: 'rgb(244, 245, 249)'}}></div>
      <div>
        {
            props.param.isChange === 'Y' &&
            <Fieldset legend="变更信息">
              <DiffPricingChangeInfo
                  ref={instance => _this.diffPricingChangeInfo = instance}
                  id={props.param.id}
                  readOnly={state.readOnly}
              />
            </Fieldset>
        }
      </div>
      <div>
        <Fieldset legend="基本信息">
          <DiffPricingBaseInfo
              ref={instance => _this.diffPricingBaseInfo = instance}
              id={props.param.id}
              procId={props.param.procId}
              updateVersion={updateVersion}
              readOnly={state.readOnly}
              isShowUseScope = {false}
          />
        </Fieldset>
      </div>

      <div>
        <Fieldset legend="申请要素">
          <DiffPricingApplyReason
              ref={instance => _this.diffPricingApplyReason = instance}
              id={props.param.id}
              procId={props.param.procId}
              updateVersion={updateVersion}
              readOnly={state.readOnly}
          />
        </Fieldset>
      </div>

    </div>
  }

  
  if ((props.param.workflowTask?.taskDefKey === "DifferentiatedPriceApply_03_01" || props.param.workflowTask?.taskDefKey === "DifferentiatedPriceChangeApply_03_01" || state.hasRoles >0)
      && (props.param.workflowTask?.finishTime === '' || props.param.workflowTask?.finishTime === null ) && state.isHis 
      && (props.param.workflowTask?.assignee === _this.$cache.getUser().id || props.param.workflowTask?.owner === _this.$cache.getUser().id )){
    state.readOnly = false;
  }

  return <div>
    <div style={{height: '12px', background: 'rgb(244, 245, 249)'}}></div>

    <div>
      {
          props.param.isChange === 'Y' &&
          <Fieldset legend="变更信息">
            <DiffPricingChangeInfo
                ref={instance => _this.diffPricingChangeInfo = instance}
                id={props.param.id}
                readOnly={state.readOnly}
            />
          </Fieldset>
      }
    </div>
    <div>
      <Fieldset legend="基本信息">
        <DiffPricingBaseInfo
            ref={instance => _this.diffPricingBaseInfo = instance}
            id={props.param.id}
            procId={props.param.procId}
            updateVersion={updateVersion}
            readOnly={state.readOnly}
            isShowUseScope = {true}
        />
      </Fieldset>
    </div>
    <div>
      <Fieldset legend="申请要素">
        <DiffPricingApplyReason
            ref={instance => _this.diffPricingApplyReason = instance}
            id={props.param.id}
            procId={props.param.procId}
            updateVersion={updateVersion}
            readOnly={props.readOnly}
        />
      </Fieldset>
    </div>
    <div>
      <Fieldset legend="定价约束">
        <DiffPricingContraintInfo
            ref={instance => _this.diffPricingContraintInfo = instance}
            id={props.param.id}
            updateVersion={updateVersion}
            readOnly={state.readOnly}
        />
      </Fieldset>
    </div>
    <div>
      <Fieldset legend="品牌">
        <BrandControlMaintenanceInfo
            ref={instance => _this.brandControlMaintenanceInfo = instance}
            id={props.param.id}
            brandValidateIsRequired={brandValidateIsRequired}
            readOnly={state.readOnly}
        />
        <BrandList
            ref={instance => _this.brandList = instance}
            id={props.param.id}
            updateVersion={updateVersion}
            refreshDiffPricingApplyFlowChangeInfo={refreshDiffPricingApplyFlowChangeInfo}
            setBrandControlMaintenanceInfoRequired={setBrandControlMaintenanceInfoRequired}
            readOnly={state.readOnly}
        />
      </Fieldset>
    </div>
    <div>
      <Fieldset legend="供应商">
        <SupplierControlMaintenanceInfo
            ref={instance => _this.supplierControlMaintenanceInfo = instance}
            id={props.param.id}
            supplierValidateIsRequired={supplierValidateIsRequired}
            readOnly={state.readOnly}
        />
        <SupplierList
            ref={instance => _this.brandList = instance}
            id={props.param.id}
            updateVersion={updateVersion}
            refreshDiffPricingApplyFlowChangeInfo={refreshDiffPricingApplyFlowChangeInfo}
            setSupplierControlMaintenanceInfoRequired={setSupplierControlMaintenanceInfoRequired}
            readOnly={state.readOnly}
        />
      </Fieldset>
    </div>
    <div>
      <Fieldset legend="金融产品">
        <ProductList
            ref={instance => _this.productList = instance}
            id={props.param.id}
            updateVersion={updateVersion}
            refreshDiffPricingApplyFlowChangeInfo={refreshDiffPricingApplyFlowChangeInfo}
            readOnly={state.readOnly}
        />
      </Fieldset>
    </div>

  </div>
}
defineExpose({
  // 暴露方法供父组件调用
  saveAll,
  saveOnlyValidateBaseInfo
})
</script>
<style lang='less'>

</style>

<template>
  <component :is='_renderdetail'></component>
</template>

<script lang="jsx" setup>
import DiffPricingChangeApplyInfo from "./DiffPricingChangeApplyInfo"
import DiffPricingChangeInfo from "./DiffPricingChangeInfo"
import DiffPricingChangeBaseInfo from "./DiffPricingChangeBaseInfo"
import DiffPricingChangeContraintInfo from "./DiffPricingChangeContraintInfo"
import ProductList from "./ProductList"
import BrandList from "./BrandList.vue";
import SupplierList from "./SupplierList.vue";
import BrandControlMaintenanceInfo from "./BrandControlMaintenanceInfo.vue";
import SupplierControlMaintenanceInfo from "./SupplierControlMaintenanceInfo.vue";
import {cache} from '@amix/tools';

let _this  = getCurrentInstance().proxy
const props = defineProps(["param","readOnly"])
const state = reactive({
  beforeInfoReady:false,
  isHis:true,
  hasRoles:cache.getUser().roles.filter(item => ['R0506','R0507','R0508'].includes(item.code)).length,
})
_this.diffPricingChangeApplyInfoCompareId = Math.uuid()
_this.diffPricingChangeBaseInfoCompareId = Math.uuid()
_this.diffPricingChangeContraintInfoCompareId = Math.uuid()
_this.brandControlMaintenanceInfoCompareId = Math.uuid()
_this.SupplierControlMaintenanceInfoCompareId = Math.uuid()
_this.brandListCompareId = Math.uuid()
const dataReady = (voInfo) => {
  _this.voInfo = voInfo
}
const refresh = async () => {
  if (state.hasRoles <=0 && (props.param.workflowTask.taskDefKey === "DifferentiatedPriceApply_01" || props.param.workflowTask.taskDefKey === "DifferentiatedPriceChangeApply_01" )){
    await _this.diffPricingChangeInfo.refresh();
    await _this.diffPricingChangeBaseInfoAfter.refresh();
    await _this.diffPricingChangeApplyInfoAfter.refresh();
  }else {
    await _this.diffPricingChangeApplyInfoAfter.refresh();
    await _this.diffPricingChangeInfo.refresh();
    await _this.diffPricingChangeBaseInfoAfter.refresh();
    await _this.diffPricingChangeContraintInfoAfter.refresh();
    await _this.brandControlMaintenanceInfoAfter.refresh();
    await _this.supplierControlMaintenanceInfoAfter.refresh();
    await _this.changeBrandList.tableRefresh();
    await _this.changeSupplierList.tableRefresh();
    await _this.changeProductList.tableRefresh();
  }
}
const diffPricingChangeContraintInfoReady=()=>{
  state.beforeInfoReady = true
}
const setBrandControlMaintenanceInfoRequired = (flag) => {

}

const brandValidateIsRequired = () => {
}


const setSupplierControlMaintenanceInfoRequired = (flag) => {

}

const supplierValidateIsRequired = () => {
}

const _renderdetail = () => {

  if ((props.param.record?.type !== 'undefined' && props.param.record?.type === '2') || state.hasRoles >0){
    state.isHis = false;
  }
  if (state.isHis && (props.param.workflowTask?.taskDefKey === "DifferentiatedPriceApply_01" || props.param.workflowTask?.taskDefKey === "DifferentiatedPriceApply_02"|| props.param.workflowTask?.taskDefKey === "DifferentiatedPriceApply_03"
          || props.param.workflowTask?.taskDefKey === "DifferentiatedPriceChangeApply_01" || props.param.workflowTask?.taskDefKey === "DifferentiatedPriceChangeApply_02"|| props.param.workflowTask?.taskDefKey === "DifferentiatedPriceChangeApply_03")
      && (props.param.workflowTask?.finishTime === '' || props.param.workflowTask?.finishTime === null )){
    return <div>
      <div>
        <Fieldset legend="变更信息">
          <DiffPricingChangeInfo
              ref={instance => _this.diffPricingChangeInfo = instance}
              id={props.param.id}
              readOnly={props.param.readOnly}
          />
        </Fieldset>
      </div>
      <div>
        <div>
          <Fieldset legend="基本信息">
            <Row class="ro-diff-container">
              <Col span={12} class={'colLeft'}>
                <div class="ro-diff-title">变更前</div>
                <DiffPricingChangeBaseInfo
                    ref={instance => _this.diffPricingChangeBaseInfo = instance}
                    id={props.param.parentId}
                    readOnly={props.readOnly}
                    compareL={true}
                    compareId={_this.diffPricingChangeBaseInfoCompareId}
                    dataReady={diffPricingChangeContraintInfoReady}
                    isShowUseScope = {false}

                />
              </Col>
              <Col span={12} class={'colRight'}>
                {state.beforeInfoReady&&<><div class="ro-diff-title">变更后</div>
                  <DiffPricingChangeBaseInfo
                      ref={instance => _this.diffPricingChangeBaseInfoAfter = instance}
                      id={props.param.id}
                      readOnly={props.readOnly}
                      compareR={true}
                      compareId={_this.diffPricingChangeBaseInfoCompareId}
                      showDiff={true}
                      isShowUseScope = {false}
                  />  </>   }
              </Col>
            </Row>
          </Fieldset>
        </div>

      </div>

      <div>
        <div>
          <Fieldset legend="申请要素">
            <Row class="ro-diff-container">
              <Col span={12} class={'colLeft'}>
                <div class="ro-diff-title">变更前</div>
                <DiffPricingChangeApplyInfo
                    ref={instance => _this.diffPricingChangeApplyInfo = instance}
                    id={props.param.parentId}
                    readOnly={props.readOnly}
                    compareL={true}
                    compareId={_this.diffPricingChangeApplyInfoCompareId}
                    dataReady={diffPricingChangeContraintInfoReady}

                />
              </Col>
              <Col span={12} class={'colRight'}>
                {state.beforeInfoReady&&<><div class="ro-diff-title">变更后</div>
                  <DiffPricingChangeApplyInfo
                      ref={instance => _this.diffPricingChangeApplyInfoAfter = instance}
                      id={props.param.id}
                      readOnly={props.readOnly}
                      compareR={true}
                      compareId={_this.diffPricingChangeApplyInfoCompareId}
                      showDiff={true}

                  />  </>   }
              </Col>
            </Row>
          </Fieldset>
        </div>
      </div>
    </div>
  }

  return <div>
    <div>
      <Fieldset legend="变更信息">
        <DiffPricingChangeInfo
            ref={instance => _this.diffPricingChangeInfo = instance}
            id={props.param.id}
            readOnly={props.param.readOnly}
        />
      </Fieldset>
    </div>
    <div>
      <div>
        <Fieldset legend="基本信息">
          <Row class="ro-diff-container">
            <Col span={12} class={'colLeft'}>
              <div className="ro-diff-title">变更前</div>
              <DiffPricingChangeBaseInfo
                  ref={instance => _this.diffPricingChangeBaseInfo = instance}
                  id={props.param.parentId}
                  readOnly={props.readOnly}
                  compareL={true}
                  compareId={_this.diffPricingChangeBaseInfoCompareId}
                  dataReady={diffPricingChangeContraintInfoReady}
                  isShowUseScope={true}
              />
            </Col>
            <Col span={12} class={'colRight'}>
              {state.beforeInfoReady&&<><div class="ro-diff-title">变更后</div>
                <DiffPricingChangeBaseInfo
                    ref={instance => _this.diffPricingChangeBaseInfoAfter = instance}
                    id={props.param.id}
                    readOnly={props.readOnly}
                    compareR={true}
                    compareId={_this.diffPricingChangeBaseInfoCompareId}
                    showDiff={true}
                    isShowUseScope={true}
                />  </>   }
            </Col>
          </Row>
        </Fieldset>
      </div>

    </div>
    <div>
      <div>
        <Fieldset legend="申请要素">
          <Row class="ro-diff-container">
            <Col span={12} class={'colLeft'}>
              <div className="ro-diff-title">变更前</div>
              <DiffPricingChangeApplyInfo
                  ref={instance => _this.diffPricingChangeApplyInfo = instance}
                  id={props.param.parentId}
                  readOnly={props.readOnly}
                  compareL={true}
                  compareId={_this.diffPricingChangeApplyInfoCompareId}
                  dataReady={diffPricingChangeContraintInfoReady}

              />
            </Col>
            <Col span={12} class={'colRight'}>
              {state.beforeInfoReady && <>
                <div className="ro-diff-title">变更后</div>
                <DiffPricingChangeApplyInfo
                    ref={instance => _this.diffPricingChangeApplyInfoAfter = instance}
                    id={props.param.id}
                    readOnly={props.readOnly}
                    compareR={true}
                    compareId={_this.diffPricingChangeApplyInfoCompareId}
                    showDiff={true}

                />  </>}
            </Col>
          </Row>
        </Fieldset>
      </div>
    </div>
    <div>
      <div>
        <Fieldset legend="定价约束">
          <Row class="ro-diff-container">
            <Col span={12} class={'colLeft'}>
              <div className="ro-diff-title">变更前</div>
              <div>
                <DiffPricingChangeContraintInfo
                    ref={instance => _this.diffPricingChangeContraintInfo = instance}
                    id={props.param.parentId}
                    readOnly={props.readOnly}
                    compareL={true}
                    compareId={_this.diffPricingChangeContraintInfoCompareId}
                />
              </div>
            </Col>
            <Col span={12} class={'colRight'}>
              <div className="ro-diff-title">变更后</div>
              <div>
                <DiffPricingChangeContraintInfo
                    ref={instance => _this.diffPricingChangeContraintInfoAfter = instance}
                    id={props.param.id}
                    readOnly={props.readOnly}
                    compareR={true}
                    compareId={_this.diffPricingChangeContraintInfoCompareId}
                    showDiff={true}
                />
              </div>
            </Col>
          </Row>

        </Fieldset>
      </div>
    </div>
    <div>
      <Fieldset legend="品牌">
        <div>
          <Fieldset legend="变更前">
            <BrandControlMaintenanceInfo
                ref={instance => _this.brandControlMaintenanceInfo = instance}
                brandValidateIsRequired={brandValidateIsRequired}
                id={props.param.parentId}
                compareL={true}
                compareId={_this.brandControlMaintenanceInfoCompareId}
                readOnly={true}
            />
            <BrandList
                ref={instance => _this.brandList = instance}
                id={props.param.parentId}
                readOnly={true}
                setBrandControlMaintenanceInfoRequired={setBrandControlMaintenanceInfoRequired}
                compareL={true}
                compareId={_this.brandListCompareId}
            />
          </Fieldset>
        </div>
        <div>
          <Fieldset legend="变更后">
            <BrandControlMaintenanceInfo
                ref={instance => _this.brandControlMaintenanceInfoAfter = instance}
                id={props.param.id}
                brandValidateIsRequired={brandValidateIsRequired}
                readOnly={true}
                compareR={true}
                compareId={_this.brandControlMaintenanceInfoCompareId}
                showDiff={true}
            />
            <BrandList
                ref={instance => _this.changeBrandList = instance}
                id={props.param.id}
                parentId={props.param.parentId}
                isChange={true}
                readOnly={true}
                setBrandControlMaintenanceInfoRequired={setBrandControlMaintenanceInfoRequired}
                compareR={true}
                compareId={_this.brandListCompareId}
                showDiff={true}
            />
          </Fieldset>
        </div>
      </Fieldset>
    </div>
    <div>
      <Fieldset legend="供应商">
        <div>
          <Fieldset legend="变更前">
            <SupplierControlMaintenanceInfo
                ref={instance => _this.supplierControlMaintenanceInfo = instance}
                supplierValidateIsRequired={supplierValidateIsRequired}
                id={props.param.parentId}
                compareL={true}
                compareId={_this.SupplierControlMaintenanceInfoCompareId}
                readOnly={true}
            />
            <SupplierList
                ref={instance => _this.brandList = instance}
                id={props.param.parentId}
                setSupplierControlMaintenanceInfoRequired={setSupplierControlMaintenanceInfoRequired}
                readOnly={true}
            />
          </Fieldset>
        </div>
        <div>
          <Fieldset legend="变更后">
            <SupplierControlMaintenanceInfo
                ref={instance => _this.supplierControlMaintenanceInfoAfter = instance}
                supplierValidateIsRequired={supplierValidateIsRequired}
                id={props.param.id}
                readOnly={true}
                compareR={true}
                compareId={_this.SupplierControlMaintenanceInfoCompareId}
                showDiff={true}
            />
            <SupplierList
                ref={instance => _this.changeSupplierList = instance}
                id={props.param.id}
                parentId={props.param.parentId}
                setSupplierControlMaintenanceInfoRequired={setSupplierControlMaintenanceInfoRequired}
                isChange={true}
                readOnly={true}
                showDiff={true}
            />
          </Fieldset>
        </div>
      </Fieldset>
    </div>
    <div>
      <Fieldset legend="金融产品">
        <div>
          <Fieldset legend="变更前">
            <ProductList
                ref={instance => _this.productList = instance}
                id={props.param.parentId}
                readOnly={true}
            />
          </Fieldset>
        </div>
        <div>
          <Fieldset legend="变更后">
            <ProductList
                ref={instance => _this.changeProductList = instance}
                id={props.param.id}
                parentId={props.param.parentId}
                isChange={true}
                readOnly={true}
                showDiff={true}
            />
          </Fieldset>
        </div>
      </Fieldset>
    </div>
  </div>
}
defineExpose({
  refresh
})
</script>
<style lang='less'>

</style>

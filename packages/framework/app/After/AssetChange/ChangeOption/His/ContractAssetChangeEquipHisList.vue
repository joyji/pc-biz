<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import * as rest from "@amix/components/src/rest";
import { cache} from '@amix/tools';
import { Currency } from '@amix/components';


const _this  = getCurrentInstance().proxy;
const menu = JSON.parse(cache.getItem('menu'))
const props = defineProps(['data', 'param', 'contractApplyId', 'equipRef', 'baseInfoRef']);

const state = reactive({
  bizTypeGroupV: '',
});

const formReady = (voList) => {
  _this.voList = voList;
  _this.voList.setColumnTemplate("brandEquipRating", (text, record, i) => {
    return (
        <a
            onClick={() => {
              if (hasMenu(menu, 'F10-01-01')) {
                rest.get('/brand/getBrandInfoByCode', {brandCode: record?.brandId}, undefined, 'prod')
                    .then((res) => {
                      _this.$flexTabs.open("品牌详情", "Prod/Library/Brand/BrandDetail", {
                        brandId: res?.data.brandId
                      })
                    })
              }else {
                _this.$Message.error("您暂无查看权限！");
              }
            }
            }
        >
          {text}
        </a>
    );
  });
}

const dataReady = (voList) => {
  let b = [2, 3].includes(state.bizTypeGroupV);
  props?.equipRef?.value?.showHighlight();
  _this.voList = voList;
  // 添加总计
  const data = _this?.voList?.getData();
  if (data?.length > 0) {
    _this?.voList?.setTableFooter(bodyData => {
      const totalSummarizes = bodyData?.totalSummarizes;
      return totalSummarizes ?
            b ?
            <tfoot className="summary-footer">
                <tr>
                  <td rowSpan={1} colSpan={1} className="header">{"合计"}</td>
                  <td rowSpan={1} colSpan={1} className="header"/>
                  <td rowSpan={1} colSpan={1} className="header"/>
                  <td rowSpan={1} colSpan={1} className="header"/>
                  <td rowSpan={1} colSpan={1} className="header"/>
                  <td rowSpan={1} colSpan={1} className="header"/>
                  <td rowSpan={1} colSpan={1} className="header"/>
                  <td rowSpan={1} colSpan={1} className="header"/>
                  <td rowSpan={1} colSpan={1} className="header"/>
                  <td rowSpan={1} colSpan={1} className="header">
                    <Currency value={totalSummarizes.buyTotalPrice} decimalDigits={2} reading/>
                  </td>
                  <td rowSpan={1} colSpan={1} className="header"/>
                  <td rowSpan={1} colSpan={1} className="header"/>
                  <td rowSpan={1} colSpan={1} className="header"/>
                  <td rowSpan={1} colSpan={1} className="header"/>
                  <td rowSpan={1} colSpan={1} className="header"/>
                  <td rowSpan={1} colSpan={1} className="header"/>
                  <td rowSpan={1} colSpan={1} className="header"/>
                  <td rowSpan={1} colSpan={1} className="header"/>
                  <td rowSpan={1} colSpan={1} className="header"/>
                  <td rowSpan={1} colSpan={1} className="header"/>
                </tr>
                </tfoot>  :
            <tfoot className="summary-footer">
              <tr>
                <td rowSpan={1} colSpan={1} className="header">{"合计"}</td>
                <td rowSpan={1} colSpan={1} className="header"/>
                <td rowSpan={1} colSpan={1} className="header"/>
                <td rowSpan={1} colSpan={1} className="header"/>
                <td rowSpan={1} colSpan={1} className="header"/>
                <td rowSpan={1} colSpan={1} className="header"/>
                <td rowSpan={1} colSpan={1} className="header"/>
                <td rowSpan={1} colSpan={1} className="header"/>
                <td rowSpan={1} colSpan={1} className="header"/>
                <td rowSpan={1} colSpan={1} className="header">
                  <Currency value={totalSummarizes.totalPrice} decimalDigits={2} reading/>
                </td>
                <td rowSpan={1} colSpan={1} className="header"/>
                <td rowSpan={1} colSpan={1} className="header"/>
                <td rowSpan={1} colSpan={1} className="header"/>
                <td rowSpan={1} colSpan={1} className="header"/>
                <td rowSpan={1} colSpan={1} className="header"/>
                <td rowSpan={1} colSpan={1} className="header"/>
                <td rowSpan={1} colSpan={1} className="header"/>
                <td rowSpan={1} colSpan={1} className="header"/>
                <td rowSpan={1} colSpan={1} className="header"/>
                <td rowSpan={1} colSpan={1} className="header"/>
                <td rowSpan={1} colSpan={1} className="header"/>
                <td rowSpan={1} colSpan={1} className="header"/>
                <td rowSpan={1} colSpan={1} className="header"/>
                <td rowSpan={1} colSpan={1} className="header"/>
                <td rowSpan={1} colSpan={1} className="header"/>
                <td rowSpan={1} colSpan={1} className="header"/>
                <td rowSpan={1} colSpan={1} className="header"/>
                <td rowSpan={1} colSpan={1} className="header"/>
                <td rowSpan={1} colSpan={1} className="header"/>
                <td rowSpan={1} colSpan={1} className="header"/>
                <td rowSpan={1} colSpan={1} className="header"/>
                <td rowSpan={1} colSpan={1} className="header"/>
                <td rowSpan={1} colSpan={1} className="header"/>
      </tr>
      </tfoot>
          : null;
    });
  }

}
const hasMenu = (menuList , targetId) =>{
  if(!menuList || menuList.length === 0) return false;
  for(const menu of menuList){
    const queue = [...menuList];
    while(queue.length>0){
      const current = queue.shift();

      if(current.id === targetId)  return true;

      if(current.children && current.children.length>0){
        queue.push(...current.children);
      }
    }
    return false;
  }
  return true;
}

const isShow = () => {
  // 业务类型 bizTypeGroup  1、4代表直租、形回
  const baseInfoVoInfo = props.baseInfoRef.value?._this?.voInfo;
  const bizTypeGroupV = baseInfoVoInfo && baseInfoVoInfo.getValue('bizTypeGroup');
  state.bizTypeGroupV = bizTypeGroupV;
}

const render = () => {
  isShow();
  return !!state.bizTypeGroupV &&(
    <Fieldset legend={"原租赁物信息"} showArrow={true}>
      <DataTable
        dataFormId={[2, 3].includes(state.bizTypeGroupV) ? 'assetchange-ContractAssetChangeEquipLeaseBackHisList' : 'assetchange-ContractAssetChangeEquipHisList'}
        params={{contractApplyId: props.contractApplyId}}
        formReady={formReady}
        dataReady={dataReady}
        contextPath="after"
      />
    </Fieldset>
  )
}

defineExpose({
  _this,
  isShow
})
</script>

<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

import { cache} from '@amix/tools';
import { isEmpty } from "@amix/tools/src/utils";
import * as rest from "@amix/components/src/rest";

const menu = JSON.parse(cache.getItem('menu'))


const props = defineProps(['contractApplyId', 'contractStage', 'creditOtherInfoRef', 'baselnfoRef']);

const _this  = getCurrentInstance().proxy;
let insThis = {}
const state = reactive({
  isShow: false,
  leaseTypeV: '',
});

const formReady = (voList) => {
  insThis.voList = voList;
  insThis.voList.addButton([{
    name: '导出Excel',
    type: 'primary',
    onClick: exportExcel,
  }]);

  insThis.voList.setColumnTemplate("brandEquipRating", (text, record, i) => {
    if (isEmpty(text)){
      text = '--';
    }
    if (record?.brandId) {
      return (
          <a
              onClick={() => {
                if (hasMenu(menu, 'F10-01-01')) {
                  rest.get('/brand/getBrandInfoByCode', {brandCode: record?.brandId}, undefined, 'prod')
                      .then((res) => {
                        _this.$flexTabs.open("品牌详情", "Prod/Library/Brand/BrandDetail", {
                          brandId: res.data.brandId,
                          operationType: 'detail',
                          readOnly: true,
                        })
                      })
                } else {
                  _this.$Message.error("您暂无查看权限！");
                }
              }
              }
          >
            {text}
          </a>
      );
    }else {
      return text
    }
  });
}

const dataReady = () => {
  showDeviceReg();
}

const exportExcel = () => {
  insThis.voList.exportExcel(true, '租赁物信息.xlsx');
}

const isShowTable = () => {
  // 业务信息中基本信息 业务类型 leaseType  1、4代表直租、形回 2、3回租
  const creditOtherInfoVoInfo = props.creditOtherInfoRef?.value && props.creditOtherInfoRef?.value.insThis.voList;
  state.leaseTypeV = creditOtherInfoVoInfo && creditOtherInfoVoInfo.getValue('leaseType');
  state.isShow = !!creditOtherInfoVoInfo;
}

const showDeviceReg = () => {
  // 医疗器械注册证号 deviceRegistrationNo 是否需获取授权书 isObtainAuthorization 仅【业务方向大类为医疗普惠】且【业务类型为直租/形回】展示；
  // 业务类型 leaseType  1、4代表直租、形回 2、3回租
  const creditOtherInfoVoInfo = props.creditOtherInfoRef?.value && props.creditOtherInfoRef?.value.insThis.voList;
  const leaseTypeV = creditOtherInfoVoInfo && creditOtherInfoVoInfo.getValue('leaseType'); // 业务信息中基本信息 业务类型
  const bizDirectionBigV = props.baselnfoRef.value?.insThis.voList && props.baselnfoRef.value?.insThis.voList.getValue('bizDirectionBig'); // 业务方向大类
  if (bizDirectionBigV === '01' && [1, 4].includes(leaseTypeV)) {
    insThis.voList && insThis.voList.setColumnVisible('deviceRegistrationNo', true);
    insThis.voList && insThis.voList.setColumnVisible('isObtainAuthorization', true);
  } else {
    insThis.voList && insThis.voList.setColumnVisible('deviceRegistrationNo', false);
    insThis.voList && insThis.voList.setColumnVisible('isObtainAuthorization', false);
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

const _render = () => {
  isShowTable();
  return state.isShow && (
    <Fieldset legend="租赁物信息">
      <DataTable
        dataFormId={[2, 3].includes(state.leaseTypeV) ? 'contractledger-ContractEquipLeaseBackList' : 'contractledger-ContractEquipList'}
        formReady={formReady}
        dataReady={dataReady}
        contextPath="after"
        params={{ contractApplyId: props.contractApplyId, contractStage: props.contractStage }}
        enableTotal
      />
    </Fieldset>
  )
}

defineExpose({
  isShowTable,
  showDeviceReg
})
</script>

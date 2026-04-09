<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import ContractAssetChangeEquipListEdit from './ContractAssetChangeEquipListEdit';
import * as rest from "@amix/components/src/rest";
import { cache} from '@amix/tools';
import { Currency } from '@amix/components';

const _this  = getCurrentInstance().proxy;
const menu = JSON.parse(cache.getItem('menu'))
const props = defineProps(['data', 'param', 'contractApplyId' ,'newContractApplyId', 'readOnly', 'equipHisRef', 'baseInfoRef']);

const state = reactive({
  bizTypeGroupV: '',
});

const formReady = (voList) => {
  _this.voList = voList;
  let btn = [];
  const btnHandler = [{
    name: '新增',
    type: 'primary',
    onClick: add,
  }, {
    name: '修改',
    selectBind: true,
    onClick: edit,
  }, {
    name: '删除',
    selectBind: true,
    onClick: remove,
  }, {
    name: '复制',
    selectBind: true,
    onClick: copyItem,
  }];
  const btnExport = {
    name: '导出Excel',
    onClick: exportExcel,
  };
  const btnInTo =  {
    group: 'upload',
    action: `/assetchange/contractEquipImport?contractApplyId=${props.contractApplyId}&newContractApplyId=${props.newContractApplyId}`,
    name: '导入Excel',
    onChange: intoExcel
  };
  const btnDown =  {
    name: '下载导入模板',
    onClick: downExcel
  };
  if (props.readOnly) {
    btn.push(btnExport);
  } else {
    btn.push(btnExport);
    btn.push(btnInTo);
    btn.push(btnDown);
    btn = [ ...btnHandler, ...btn ];
  }
  _this.voList.addButton(btn);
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

const dataReady = (voList) => {
  // 新增信息高亮展示；修改的数据高亮展示修改字段
  showHighlight();
  // 添加删除标记
  addRemoveMarker();

  let b = [2, 3].includes(state.bizTypeGroupV);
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
              </tfoot> :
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

const showHighlight = () => {
  // 'assetchange-ContractAssetChangeEquipLeaseBackList'
  // 现：租赁物信息主键 equipId 设备编号 equipmentCode  租赁物名称 equipmentName 租赁物简称 equipmentShortName 型号/规格 model 
  //     数量 quantity 单位 unit 购买单价（元） buyUnitPrice 购买总价（元） buyTotalPrice 品牌名称 brandName  品牌编号 brandId
  //     生产商 producerName 供应商 supplierName 设备卖方 equipSeller 发票号码 invoiceNo 购买时间 buyTime 设备设置地址 deviceSetAddress 
  //     折扣系数 discountFactor 折后单价 discountedUnitPrice 折后总价 discountedTotlePrice 供应商ID supplierId
  // 原：
  // 'assetchange-ContractAssetChangeEquipList'
  // 现：租赁物类型 equipType 单价（RMB) unitPrice 总价（RMB） totalPrice 医疗器械注册证号 deviceRegistrationNo 国产/进口设备 equipmentSource
  //     贸易类型 tradeType 供应商是否首单合作 isFirstCooperation 是否需获取授权书 isNeedAuthorization 是否超价格上下限 isExceedPriceLimit
  //     交付时间填写方式 deliveryTimeWay 日期节点 dateNode 交付方式 deliveryWay 时间节点（天数） timeNode 交付时间 deliveryTime
  //     质量保证期（月） warrantyPeriod 供应商评级 supplierRating 是否提供远程服务 isProvideLongService 是否提供锁机服务 isProvideLockService
  //     设备交付地址 equipmentDeliveryAddress 设备设置地址 deviceSetAddress 备注 remark
  // 原：
  const equipHisVoList = props?.equipHisRef?.value && props?.equipHisRef?.value?._this?.voList;
  let equipHisD = equipHisVoList && equipHisVoList.getData(); // 原租赁物信息数据
  const equipD = _this?.voList && _this?.voList?.getData();
  const colorObj = { background:'#ffece8 !important' };
  const colorObjOri = { background:'transparent !important' };
  // 原租赁物信息 、现租赁物信息 模版加载完后
  if (equipHisD && equipD && equipD.length) {
    equipHisVoList.getAllData().then((d) => {
      equipHisD = d.dataList;
      equipD.forEach(item => {
        // 现的 originalRelaId 跟原：equipId 对比
        const hasItem = equipHisD.filter(k => k.equipId === item.originalRelaId);
        const itemArr = [];
        const styleArr = [];
        if (!item.isDeleted) {
          _this.voList && _this.voList.setRowStyle(item.__key, colorObjOri);
          if (hasItem.length > 0) {
            // 原中有 说明是修改的数据 不同的数据高亮
            // 设备编号
            (item.equipmentCode !== hasItem[0].equipmentCode) && itemArr.push(item);
            (item.equipmentCode !== hasItem[0].equipmentCode) && styleArr.push('equipmentCode');
            // 租赁物名称
            (item.equipmentName !== hasItem[0].equipmentName) && itemArr.push(item);
            (item.equipmentName !== hasItem[0].equipmentName) && styleArr.push('equipmentName');
            // 租赁物简称
            (item.equipmentShortName !== hasItem[0].equipmentShortName) && itemArr.push(item);
            (item.equipmentShortName !== hasItem[0].equipmentShortName) && styleArr.push('equipmentShortName');
            // 型号/规格
            (item.model !== hasItem[0].model) && itemArr.push(item);
            (item.model !== hasItem[0].model) && styleArr.push('model');
            // 数量
            (item.quantity !== hasItem[0].quantity) && itemArr.push(item);
            (item.quantity !== hasItem[0].quantity) && styleArr.push('quantity');
            // 单位
            (item.unit !== hasItem[0].unit) && itemArr.push(item);
            (item.unit !== hasItem[0].unit) && styleArr.push('unit');
            // 购买单价（元）
            (item.buyUnitPrice !== hasItem[0].buyUnitPrice) && itemArr.push(item);
            (item.buyUnitPrice !== hasItem[0].buyUnitPrice) && styleArr.push('buyUnitPrice');
            // 购买总价（元）
            (item.buyTotalPrice !== hasItem[0].buyTotalPrice) && itemArr.push(item);
            (item.buyTotalPrice !== hasItem[0].buyTotalPrice) && styleArr.push('buyTotalPrice');
            // 品牌名称
            (item.brandName !== hasItem[0].brandName) && itemArr.push(item);
            (item.brandName !== hasItem[0].brandName) && styleArr.push('brandName');
            // 品牌编号
            (item.brandId !== hasItem[0].brandId) && itemArr.push(item);
            (item.brandId !== hasItem[0].brandId) && styleArr.push('brandId');
            // 生产商
            (item.producerName !== hasItem[0].producerName) && itemArr.push(item);
            (item.producerName !== hasItem[0].producerName) && styleArr.push('producerName');
            // 供应商
            (item.supplierName !== hasItem[0].supplierName) && itemArr.push(item);
            (item.supplierName !== hasItem[0].supplierName) && styleArr.push('supplierName');
            // 设备卖方
            (item.equipSeller !== hasItem[0].equipSeller) && itemArr.push(item);
            (item.equipSeller !== hasItem[0].equipSeller) && styleArr.push('equipSeller');
            // 发票号码
            (item.invoiceNo !== hasItem[0].invoiceNo) && itemArr.push(item);
            (item.invoiceNo !== hasItem[0].invoiceNo) && styleArr.push('invoiceNo');
            // 序列号
            (item.serialNumber !== hasItem[0].serialNumber) && itemArr.push(item);
            (item.serialNumber !== hasItem[0].serialNumber) && styleArr.push('serialNumber');
            // 购买时间
            (new Date(item.buyTime).getTime() !== new Date(hasItem[0].buyTime).getTime()) && itemArr.push(item);
            (new Date(item.buyTime).getTime() !== new Date(hasItem[0].buyTime).getTime()) && styleArr.push('buyTime');
            // 设备设置地址
            (item.deviceSetAddress !== hasItem[0].deviceSetAddress) && itemArr.push(item);
            (item.deviceSetAddress !== hasItem[0].deviceSetAddress) && styleArr.push('deviceSetAddress');
            // 折扣系数
            (item.discountFactor !== hasItem[0].discountFactor) && itemArr.push(item);
            (item.discountFactor !== hasItem[0].discountFactor) && styleArr.push('discountFactor');
            // 折后单价
            (item.discountedUnitPrice !== hasItem[0].discountedUnitPrice) && itemArr.push(item);
            (item.discountedUnitPrice !== hasItem[0].discountedUnitPrice) && styleArr.push('discountedUnitPrice');
            // 折后总价
            (item.discountedTotlePrice !== hasItem[0].discountedTotlePrice) && itemArr.push(item);
            (item.discountedTotlePrice !== hasItem[0].discountedTotlePrice) && styleArr.push('discountedTotlePrice');
            // 租赁物类型
            (item.equipType !== hasItem[0].equipType) && itemArr.push(item);
            (item.equipType !== hasItem[0].equipType) && styleArr.push('equipType');
            // 单价（RMB)
            (item.unitPrice !== hasItem[0].unitPrice) && itemArr.push(item);
            (item.unitPrice !== hasItem[0].unitPrice) && styleArr.push('unitPrice');
            // 总价（RMB） 
            (item.totalPrice !== hasItem[0].totalPrice) && itemArr.push(item);
            (item.totalPrice !== hasItem[0].totalPrice) && styleArr.push('totalPrice');
            // 医疗器械注册证号
            (item.deviceRegistrationNo !== hasItem[0].deviceRegistrationNo) && itemArr.push(item);
            (item.deviceRegistrationNo !== hasItem[0].deviceRegistrationNo) && styleArr.push('deviceRegistrationNo');
            // 国产/进口设备
            (item.equipmentSource !== hasItem[0].equipmentSource) && itemArr.push(item);
            (item.equipmentSource !== hasItem[0].equipmentSource) && styleArr.push('equipmentSource');
            // 贸易类型
            (item.tradeType !== hasItem[0].tradeType) && itemArr.push(item);
            (item.tradeType !== hasItem[0].tradeType) && styleArr.push('tradeType');
            // 供应商是否首单合作
            (item.isFirstCooperation !== hasItem[0].isFirstCooperation) && itemArr.push(item);
            (item.isFirstCooperation !== hasItem[0].isFirstCooperation) && styleArr.push('isFirstCooperation');
            // 是否需获取授权书
            (item.isNeedAuthorization !== hasItem[0].isNeedAuthorization) && itemArr.push(item);
            (item.isNeedAuthorization !== hasItem[0].isNeedAuthorization) && styleArr.push('isNeedAuthorization');
            // 是否超价格上下限
            (item.isExceedPriceLimit !== hasItem[0].isExceedPriceLimit) && itemArr.push(item);
            (item.isExceedPriceLimit !== hasItem[0].isExceedPriceLimit) && styleArr.push('isExceedPriceLimit');
            // 交付时间填写方式
            (item.deliveryTimeWay !== hasItem[0].deliveryTimeWay) && itemArr.push(item);
            (item.deliveryTimeWay !== hasItem[0].deliveryTimeWay) && styleArr.push('deliveryTimeWay');
            // 日期节点
            (new Date(item.dateNode).getTime() !== new Date(hasItem[0].dateNode).getTime()) && itemArr.push(item);
            (new Date(item.dateNode).getTime() !== new Date(hasItem[0].dateNode).getTime()) && styleArr.push('dateNode');
            // 交付方式
            (item.deliveryWay !== hasItem[0].deliveryWay) && itemArr.push(item);
            (item.deliveryWay !== hasItem[0].deliveryWay) && styleArr.push('deliveryWay');
            // 时间节点（天数）
            (item.timeNode !== hasItem[0].timeNode) && itemArr.push(item);
            (item.timeNode !== hasItem[0].timeNode) && styleArr.push('timeNode');
            // 交付时间
            (item.deliveryTime !== hasItem[0].deliveryTime) && itemArr.push(item);
            (item.deliveryTime !== hasItem[0].deliveryTime) && styleArr.push('deliveryTime');
            // 质量保证期（月）
            (item.warrantyPeriod !== hasItem[0].warrantyPeriod) && itemArr.push(item);
            (item.warrantyPeriod !== hasItem[0].warrantyPeriod) && styleArr.push('warrantyPeriod');
            // 供应商评级
            (item.supplierRating !== hasItem[0].supplierRating) && itemArr.push(item);
            (item.supplierRating !== hasItem[0].supplierRating) && styleArr.push('supplierRating');
            // 是否提供远程服务
            (item.isProvideLongService !== hasItem[0].isProvideLongService) && itemArr.push(item);
            (item.isProvideLongService !== hasItem[0].isProvideLongService) && styleArr.push('isProvideLongService');
            // 是否提供锁机服务
            (item.isProvideLockService !== hasItem[0].isProvideLockService) && itemArr.push(item);
            (item.isProvideLockService !== hasItem[0].isProvideLockService) && styleArr.push('isProvideLockService');
            // 设备交付地址
            (item.equipmentDeliveryAddress !== hasItem[0].equipmentDeliveryAddress) && itemArr.push(item);
            (item.equipmentDeliveryAddress !== hasItem[0].equipmentDeliveryAddress) && styleArr.push('equipmentDeliveryAddress');
            // 设备设置地址
            (item.deviceSetAddress !== hasItem[0].deviceSetAddress) && itemArr.push(item);
            (item.deviceSetAddress !== hasItem[0].deviceSetAddress) && styleArr.push('deviceSetAddress');
            // 备注
            (item.remark !== hasItem[0].remark) && itemArr.push(item);
            (item.remark !== hasItem[0].remark) && styleArr.push('remark');
            // 有差异的行数据
            const arr = [...new Set([...itemArr])];
            // 有差异的列名
            const newStyleArr = [...new Set(styleArr)];
            if (arr && arr.length) _this.voList && _this.voList.setCellsStyle(arr, newStyleArr, colorObj);
          } else {
            // 原中没有 先有 说明是新增的数据 高亮整行
            _this.voList && _this.voList.setRowStyle(item.__key, colorObj);
          }
        }
      });
    });
  }
}

const addRemoveMarker = () => {
  const d =  _this.voList.getData();
  const colorObj = { background:'#f3f3f3', textDecoration: 'line-through', color: '#929292' };
  d && d.forEach(item => {
    if (item.isDeleted) {
      _this.voList.setRowStyle(item.__key, colorObj);
    }
  })
}

// 新增
const add = () => {
  addAndEditModal('新增-现租赁物信息');
}

// 修改
const edit = () => {
  const row = _this.voList.getSelectedRow();
  if (row.isDeleted) {
    _this.$Message.error('已删除数据，不可编辑！');
  } else {
    addAndEditModal('编辑-现租赁物信息', row.equipId);
  }
}

// 新增/修改 弹窗
const addAndEditModal = (titleTxt, id) => {
  _this.$openModal(<ContractAssetChangeEquipListEdit baseInfoRef={props.baseInfoRef} equipId={id} newContractApplyId={props.newContractApplyId} />, {
    defaultButton: true,
    title: titleTxt,
    width: '980px',
    refresh: tableRefresh,
    onOk: (modal, component, btn) => {
      _this.$openLoading(null, 2000, {maxHeight:'unset'});
      component.save().then(data => {
          tableRefresh();
          modal.close();
          _this.$closeLoading();
      }).catch(e => {
        btn.setLoading(false);
        _this.$closeLoading();
      });
    },
    onCancel: (a, b) => {
    }
  });
}

// 删除
const remove = () => {
  const row = _this.voList.getSelectedRows();
  if (row[0].isDeleted) {
    _this.$Message.error('已删除数据，不可重复删除！');
  } else {
    _this.$Modal.confirm({
      title: '删除确认',
      content: '您确定删除吗？',
      onOk: () => {
        // 交付时间 置空
        row.forEach(item => {
          item.deliveryTime = '';
          if (item.dateNode) item.dateNode = item.dateNode.split(' ')[0];
        });
        _this.voList.deleteRows(row).then((res) => {
          if (!res) {
            _this.$Message.error('删除失败');
          }
        });
      }
    });
  }
}

// 复制
const copyItem = () => {
  const rows = _this.voList.getSelectedRows();
  if (rows.length === 1) {
    if (rows[0].isDeleted) {
      _this.$Message.error('已删除数据，不可复制！');
    } else {
      _this.$rest.post('/assetchange/copyContractEquipInfo', { copyNum: '1', equipInfo: rows[0] }, null, 'after').then((res) => {
        if (res.code === '00000000') {
          _this.$Message.info('复制成功！');
          tableRefresh();
        }
      });
    }
  } else {
    _this.$Message.info('请仅选择一条数据进行复制。');
  }
}

// 导出Excel
const exportExcel = () => {
  _this.voList.exportExcel(true, '现租赁物信息.xlsx');
}

// 导入Excel 成功 刷新表格
const intoExcel = (status, ret) => {
  _this.$openLoading('导入中...');
  if (status === 'done') {
    _this.$Message.success(`${langData.base.appframe.showCase.importRecordSuccessful}`)
    _this.voList.refresh();
    _this.$closeLoading();
  }
  if (status === 'error') {
    const a = ret.error.$Message;
    _this.$Message.error(ret.error.message);
    _this.$closeLoading();
  }
  // tableRefresh();
}

// 下载
const downExcel = () => {
  const baseInfoVoInfo = props.baseInfoRef.value._this.voInfo;
  const bizTypeV = baseInfoVoInfo && baseInfoVoInfo.getValue('bizType');
  _this.$rest.download(`/projLease/downloadTemplate`, 'get',
      {bizType: bizTypeV}, undefined, 'default', 'pre').then(res => {
    _this.$closeLoading()
  });
}

const tableRefresh = (status, ret) => {
  _this.voList.refresh();
}

const isShow = () => {
  // 业务类型 bizTypeGroup  1、4代表直租、形回
  const baseInfoVoInfo = props.baseInfoRef.value?._this?.voInfo;
  const bizTypeGroupV = baseInfoVoInfo && baseInfoVoInfo.getValue('bizTypeGroup');
  state.bizTypeGroupV = bizTypeGroupV;
}

const render = () => {
  isShow();
  return !!state.bizTypeGroupV && (
    <Fieldset legend={"现租赁物信息"} showArrow={true}>
      <DataTable
        dataFormId={[2, 3].includes(state.bizTypeGroupV) ? 'assetchange-ContractAssetChangeEquipLeaseBackList' : 'assetchange-ContractAssetChangeEquipList'}
        params={{newContractApplyId: props.newContractApplyId}}
        formReady={formReady}
        dataReady={dataReady}
        contextPath="after"
      />
    </Fieldset>
  )
}

defineExpose({
  showHighlight,
  isShow
})

</script>

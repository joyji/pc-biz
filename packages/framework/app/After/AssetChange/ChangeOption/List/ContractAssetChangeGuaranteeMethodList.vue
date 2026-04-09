<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import ContractAssetChangeGuaranteeMethodListEdit from './ContractAssetChangeGuaranteeMethodListEdit';
import { openCustDetailPage } from'@/hooks/useAfterApiHook';

const _this  = getCurrentInstance().proxy;

const props = defineProps(['data', 'param', 'newContractApplyId', 'readOnly', 'guaranteeHisRef']);

const state = reactive({
  disable: false 
});

const formReady = (voList) => {
  _this.voList = voList;
  !props.readOnly && _this.voList.addButton([{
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
    onClick: remove
  }]);
  // 担保人名称 guarantorName
  _this.voList.setColumnTemplate('guarantorName', (text, record, i) => {
    return <a onClick={() => toCustName(record)}>{text}</a>;
  });
}

const toCustName = (record) => {
  openCustDetailPage(_this, record.guarantorId, true);
}

const dataReady = () => {
  // 新增信息高亮展示；修改的数据高亮展示修改字段
  showHighlight();
  // 添加删除标记
  addRemoveMarker();
}

const showHighlight = () => {
  // 现：担保ID guaranteeId 担保人名称 guarantorName  证件类型 idType 证件号码 idNo 担保类型 guaranteeType 关系 relation 配偶知晓函 spouseNoticeLetter 配偶 spouseName 
  //     担保金额 guaranteeAmt 币种 currency 担保形式 guaranteeFormName 总公司 parentCompanyName 决议类文件 resolutionDocument 备注 remark
  // 原：担保形式 guaranteeForm
  const guaranteeHisVoList = props?.guaranteeHisRef?.value && props?.guaranteeHisRef?.value?._this?.voList;
  let guaranteeHisD = guaranteeHisVoList && guaranteeHisVoList.getData(); // 原担保信息数据
  const guaranteeD = _this?.voList && _this?.voList?.getData();
  const colorObj = { background:'#ffece8 !important' };
  if (guaranteeHisD && guaranteeD && guaranteeD.length) {
    guaranteeHisVoList.getAllData().then((d) => {
      guaranteeHisD = d.dataList;
      guaranteeHisD.forEach(item => { item.guaranteeFormName = item.guaranteeForm });
      guaranteeD.forEach(item => {
        // 现的 originalRelaId 跟原：guaranteeId 对比
        const hasItem = guaranteeHisD.filter(k => k.guaranteeId === item.originalRelaId);
        const itemArr = [];
        const styleArr = [];
        if (!item.isDeleted) {
          if (hasItem.length > 0) {
            // 原中有 说明是修改的数据 不同的数据高亮
            // 担保人名称
            (item.guarantorName !== hasItem[0].guarantorName) && itemArr.push(item);
            (item.guarantorName !== hasItem[0].guarantorName) && styleArr.push('guarantorName');
            // 证件类型
            (item.idType !== hasItem[0].idType) && itemArr.push(item);
            (item.idType !== hasItem[0].idType) && styleArr.push('idType');
            // 证件号码
            (item.idNo !== hasItem[0].idNo) && itemArr.push(item);
            (item.idNo !== hasItem[0].idNo) && styleArr.push('idNo');
            // 担保类型
            (item.guaranteeType !== hasItem[0].guaranteeType) && itemArr.push(item);
            (item.guaranteeType !== hasItem[0].guaranteeType) && styleArr.push('guaranteeType');
            // 关系
            (item.relation !== hasItem[0].relation) && itemArr.push(item);
            (item.relation !== hasItem[0].relation) && styleArr.push('relation');
            // 配偶知晓函
            (item.spouseNoticeLetter !== hasItem[0].spouseNoticeLetter) && itemArr.push(item);
            (item.spouseNoticeLetter !== hasItem[0].spouseNoticeLetter) && styleArr.push('spouseNoticeLetter');
            // 配偶
            (item.spouseName !== hasItem[0].spouseName) && itemArr.push(item);
            (item.spouseName !== hasItem[0].spouseName) && styleArr.push('spouseName');
            // 担保金额
            (item.guaranteeAmt !== hasItem[0].guaranteeAmt) && itemArr.push(item);
            (item.guaranteeAmt !== hasItem[0].guaranteeAmt) && styleArr.push('guaranteeAmt');
            // 币种
            (item.currency !== hasItem[0].currency) && itemArr.push(item);
            (item.currency !== hasItem[0].currency) && styleArr.push('currency');
            // 担保形式
            (item.guaranteeFormName !== hasItem[0].guaranteeFormName) && itemArr.push(item);
            (item.guaranteeFormName !== hasItem[0].guaranteeFormName) && styleArr.push('guaranteeFormName');
            // 总公司
            (item.parentCompanyName !== hasItem[0].parentCompanyName) && itemArr.push(item);
            (item.parentCompanyName !== hasItem[0].parentCompanyName) && styleArr.push('parentCompanyName');
            // 决议类文件
            (item.resolutionDocument !== hasItem[0].resolutionDocument) && itemArr.push(item);
            (item.resolutionDocument !== hasItem[0].resolutionDocument) && styleArr.push('resolutionDocument');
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
  const d = _this.voList.getData();
  const colorObj = { background:'#f3f3f3', textDecoration: 'line-through', color: '#929292' };
  d && d.forEach(item => {
    if (item.isDeleted) {
      _this.voList.setRowStyle(item.__key, colorObj);
    }
  })
}

// 新增
const add = () => {
  addAndEditModal('新增-现担保信息');
}

// 修改
const edit = () => {
  const row = _this.voList.getSelectedRow();
  if (row.isDeleted) {
    _this.$Message.error('已删除数据，不可编辑！');
  } else {
    addAndEditModal('编辑-现担保信息', row.guaranteeId);
  }
}

// 新增/修改 弹窗
const addAndEditModal = (titleTxt, id) => {
  const l = _this.voList.getData().filter(item => !item.isDeleted).length;
  _this.$openModal(<ContractAssetChangeGuaranteeMethodListEdit listL={l} guaranteeId={id} newContractApplyId={props.newContractApplyId} />, {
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
        _this.voList.deleteRows(row).then((res) => {
          if (!res) {
            _this.$Message.error('删除失败');
          }
        });
      }
    });
  }
}

const tableRefresh = () => {
  _this.voList.refresh();
}

const render = () => {
  return (
    <Fieldset legend={"现担保信息"} showArrow={true}>
      <DataTable
        dataFormId="assetchange-ContractAssetChangeGuaranteeMethodList"
        formReady={formReady}
        dataReady={dataReady}
        contextPath="after"
        params={{newContractApplyId: props.newContractApplyId}}
      />
    </Fieldset>
  )
}

defineExpose({
  showHighlight
})

</script>

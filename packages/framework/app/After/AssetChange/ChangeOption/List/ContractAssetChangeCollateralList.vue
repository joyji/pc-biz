<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import ContractAssetChangeCollateralListEdit from './ContractAssetChangeCollateralListEdit';
import { openCustDetailPage } from'@/hooks/useAfterApiHook';

const _this  = getCurrentInstance().proxy;

const props = defineProps(['data', 'param', 'newContractApplyId', 'readOnly', 'collateralHisRef']);

const state = reactive({});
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
    onClick: remove,
  }, {
    name: '中登财产要素模板导出（应收账款质押）',
    // type: 'primary',
    show: props.param.workflowTask.taskDefKey === 'ContractAssetChange01' || props.param.workflowTask.taskDefKey === 'ContractAssetChange03',
    onClick: downExcel
  }]);
  // 抵质押人 mortgagor
  _this.voList.setColumnTemplate('mortgagor', (text, record, i) => {
    return <a onClick={() => toCustName(record)}>{text}</a>;
  });

  _this.voList.setColFixed(["operator"], 'right');
  
  _this.voList.setColumnTemplate('fileName', (text, record, i) => {
    if (record.custType !== 'CUST_INFO_PERSON' && record.collateralType === '02' && record.collateralSpecies === '11' && (props.param.workflowTask.taskDefKey === 'ContractAssetChange01'
    || props.param.workflowTask.taskDefKey === 'ContractAssetChange03' || props.param.workflowTask.taskDefKey === 'ContractAssetChange03_2' || props.param.workflowTask.taskDefKey === 'ContractAssetChange03_3')) {
      if (record.fileId) {
        if (record && record.fileName && !state.readOnly){
            return <><a onClick={() => downLoadFile(text, record, i)}>{text}</a><Icon onClick={() => deleteItem(record)} style={{ marginLeft: '10px' }} type={'gy-delete'}></Icon></>;
          } else {
            return <a onClick={() => downLoadFile(text, record, i)}>{text}</a>;
          }
      } else {
        return (
          <Upload  
            action={`/file/opr/uploadFile/pledgeLeaseElementsUpload`}
            data = {{'stage': 'after'}}
            onChange={(fileStatus,file)=>uploadFile(fileStatus,file,record)}
            contextPath={'config'}
            name={"上传"}
            classType={'link'}
          />       
        ) 
      }
    } else {
      return <a onClick={() => downLoadFile(text, record, i)}>{text}</a>;
    }
  });
}
	// 下载中登财产要素模板导出（应收账款质押）
const downExcel = () => {
  _this.$rest.download(`/assetchange/downloadZhongDengTemplate`, 'get',
      {}, undefined, 'default', 'after').then(res => {
    _this.$closeLoading()
  });
}

// 下载中登财产要素文件
const downLoadFile=(text, record, i)=>{
     _this.$rest.download(`/file/opr/downloadFileByFileId/${record.fileId}`, 'get' ,undefined,undefined,undefined,'config');
}

// 删除中登财产要素
const deleteItem = (record) => {
  _this.$rest.post('/assetchange/updateZhongDengFileInfo', {
    dataId: record.collateralId,
    isDelete: true
  }, undefined,'after').then(res => {
    if (res) {
      tableRefresh();
      _this.$Message.info('文件删除成功')
    }
  }).catch(error => {
    // 处理异常
    console.log(error);
    _this.$Message.error('删除中登财产要素（应收账款质押）发生错误!')
  })
}

// 上传中登财产要素文件
const uploadFile = (fileStatus,file,record) => {
  if (fileStatus === 'done') {
    _this.$rest.post('/assetchange/updateZhongDengFileInfo', {
      dataId: record.collateralId,
      fileId: file?.response?.data?.fileId,
      fileName: file?.response?.data?.name
    }, undefined,'after').then(res => {
      if (res) {
        _this.voList.refresh();
        _this.$Message.info(langData.base.appframe.configuration.uploadSuccessful)
      }
    }).catch(error => {
      // 处理异常
      console.log(error);
      _this.$Message.error(error.message)
    })
  } else if (fileStatus === 'uploading') {
    console.log('uploading')
  } else {
    if(file.response && file.response.message){
      _this.$Message.error(file.response.message)
    }else{
      _this.$Message.error('上传失败')
    }
  }
}


const dataReady = () => {
  // 新增信息高亮展示；修改的数据高亮展示修改字段
  showHighlight();
  // 添加删除标记
  addRemoveMarker();
}

const toCustName = (record) => {
  openCustDetailPage(_this, record.mortgagorId, true);
}

const showHighlight = () => {
  // 现：抵质押ID collateralId 抵质押物名称 collateralName  抵质押人 mortgagor 评估价值 collateralAssessValue 抵质押方式 collateralMethod 类型 collateralType
  //     抵质押物种类 collateralSpecies 抵质押序号 collateralSequence  币种 currency 登记日期 registrationDate 评估日期 assessDate 评估机构名称 assessOrganizationName
  // 原：
  const collateralHisVoList = props?.collateralHisRef?.value?._this?.voList;
  let collateralHisD = collateralHisVoList && collateralHisVoList.getData(); // 原抵质押信息数据
  const collateralD = _this?.voList && _this.voList?.getData();
  const colorObj = {background: '#ffece8 !important'};
  if (collateralHisD && collateralD && collateralD.length) {
    collateralHisVoList.getAllData().then((d) => {
      collateralHisD = d.dataList;
      collateralD.forEach(item => {
        // 现的 originalRelaId 跟原：collateralId 对比
        const hasItem = collateralHisD.filter(k => k.collateralId === item.originalRelaId);
        const itemArr = [];
        const styleArr = [];
        if (!item.isDeleted) {
          if (hasItem.length > 0) {
            // 原中有 说明是修改的数据 不同的数据高亮
            // 抵质押物名称
            (item.collateralName !== hasItem[0].collateralName) && itemArr.push(item);
            (item.collateralName !== hasItem[0].collateralName) && styleArr.push('collateralName');
            // 抵质押人
            (item.mortgagor !== hasItem[0].mortgagor) && itemArr.push(item);
            (item.mortgagor !== hasItem[0].mortgagor) && styleArr.push('mortgagor');
            // 评估价值
            (item.collateralAssessValue !== hasItem[0].collateralAssessValue) && itemArr.push(item);
            (item.collateralAssessValue !== hasItem[0].collateralAssessValue) && styleArr.push('collateralAssessValue');
            // 抵质押方式
            (item.collateralMethod !== hasItem[0].collateralMethod) && itemArr.push(item);
            (item.collateralMethod !== hasItem[0].collateralMethod) && styleArr.push('collateralMethod');
            // 类型
            (item.collateralType !== hasItem[0].collateralType) && itemArr.push(item);
            (item.collateralType !== hasItem[0].collateralType) && styleArr.push('collateralType');
            // 抵质押物种类
            (item.collateralSpecies !== hasItem[0].collateralSpecies) && itemArr.push(item);
            (item.collateralSpecies !== hasItem[0].collateralSpecies) && styleArr.push('collateralSpecies');
            // 应收账款质押类型
            (item.receivablesPledgeType !== hasItem[0].receivablesPledgeType) && itemArr.push(item);
            (item.receivablesPledgeType !== hasItem[0].receivablesPledgeType) && styleArr.push('receivablesPledgeType');
            // 抵质押序号
            (item.collateralSequence !== hasItem[0].collateralSequence) && itemArr.push(item);
            (item.collateralSequence !== hasItem[0].collateralSequence) && styleArr.push('collateralSequence');
            // 币种
            (item.currency !== hasItem[0].currency) && itemArr.push(item);
            (item.currency !== hasItem[0].currency) && styleArr.push('currency');

            // 抵质押金额（元） collateralAmt
            (item.collateralAmt !== hasItem[0].collateralAmt) && itemArr.push(item);
            (item.collateralAmt !== hasItem[0].collateralAmt) && styleArr.push('collateralAmt');

            // 登记日期
            (new Date(item.registrationDate).getTime() !== new Date(hasItem[0].registrationDate).getTime()) && itemArr.push(item);
            (new Date(item.registrationDate).getTime() !== new Date(hasItem[0].registrationDate).getTime()) && styleArr.push('registrationDate');

            // 评估币种 assessCurrency 下拉
            (item.assessCurrency !== hasItem[0].assessCurrency) && itemArr.push(item);
            (item.assessCurrency !== hasItem[0].assessCurrency) && styleArr.push('assessCurrency');

            // 评估日期
            (new Date(item.assessDate).getTime() !== new Date(hasItem[0].assessDate).getTime()) && itemArr.push(item);
            (new Date(item.assessDate).getTime() !== new Date(hasItem[0].assessDate).getTime()) && styleArr.push('assessDate');
            // 评估机构名称
            (item.assessOrganizationName !== hasItem[0].assessOrganizationName) && itemArr.push(item);
            (item.assessOrganizationName !== hasItem[0].assessOrganizationName) && styleArr.push('assessOrganizationName');

            // 评估机构组织机构代码 assessOrganizationCode
            (item.assessOrganizationCode !== hasItem[0].assessOrganizationCode) && itemArr.push(item);
            (item.assessOrganizationCode !== hasItem[0].assessOrganizationCode) && styleArr.push('assessOrganizationCode');

            // 债务人 debtor
            (item.debtor !== hasItem[0].debtor) && itemArr.push(item);
            (item.debtor !== hasItem[0].debtor) && styleArr.push('debtor');

            // 质押通知 pledgeNotice 下拉
            (item.pledgeNotice !== hasItem[0].pledgeNotice) && itemArr.push(item);
            (item.pledgeNotice !== hasItem[0].pledgeNotice) && styleArr.push('pledgeNotice');

            // 质押通知回执 pledgeNoticeReceipt 下拉
            (item.pledgeNoticeReceipt !== hasItem[0].pledgeNoticeReceipt) && itemArr.push(item);
            (item.pledgeNoticeReceipt !== hasItem[0].pledgeNoticeReceipt) && styleArr.push('pledgeNoticeReceipt');

            // 账户共管 accountCoManagement 下拉
            (item.accountCoManagement !== hasItem[0].accountCoManagement) && itemArr.push(item);
            (item.accountCoManagement !== hasItem[0].accountCoManagement) && styleArr.push('accountCoManagement');

            // 现值（元） presentValue
            (item.presentValue !== hasItem[0].presentValue) && itemArr.push(item);
            (item.presentValue !== hasItem[0].presentValue) && styleArr.push('presentValue');

            // 是否抵质押公证 isPledgeNotarized 下拉
            (item.isPledgeNotarized !== hasItem[0].isPledgeNotarized) && itemArr.push(item);
            (item.isPledgeNotarized !== hasItem[0].isPledgeNotarized) && styleArr.push('isPledgeNotarized');

            // 登记机关 registrationAuthority
            (item.registrationAuthority !== hasItem[0].registrationAuthority) && itemArr.push(item);
            (item.registrationAuthority !== hasItem[0].registrationAuthority) && styleArr.push('registrationAuthority');

            // 购买年限 purchasePeriod
            (item.purchasePeriod !== hasItem[0].purchasePeriod) && itemArr.push(item);
            (item.purchasePeriod !== hasItem[0].purchasePeriod) && styleArr.push('purchasePeriod');

            // 发动机编号/电动机编号 engineCode
            (item.engineCode !== hasItem[0].engineCode) && itemArr.push(item);
            (item.engineCode !== hasItem[0].engineCode) && styleArr.push('engineCode');

            // 车牌号 carNo
            (item.carNo !== hasItem[0].carNo) && itemArr.push(item);
            (item.carNo !== hasItem[0].carNo) && styleArr.push('carNo');

            // 净值（元 netValue
            (item.netValue !== hasItem[0].netValue) && itemArr.push(item);
            (item.netValue !== hasItem[0].netValue) && styleArr.push('netValue');

            // 车架号/车辆识别号 frameNo
            (item.frameNo !== hasItem[0].frameNo) && itemArr.push(item);
            (item.frameNo !== hasItem[0].frameNo) && styleArr.push('frameNo');

            // 发票号 invoiceNo
            (item.invoiceNo !== hasItem[0].invoiceNo) && itemArr.push(item);
            (item.invoiceNo !== hasItem[0].invoiceNo) && styleArr.push('invoiceNo');

            // 开票日期 invoiceDate
            (new Date(item.invoiceDate).getTime() !== new Date(hasItem[0].invoiceDate).getTime()) && itemArr.push(item);
            (new Date(item.invoiceDate).getTime() !== new Date(hasItem[0].invoiceDate).getTime()) && styleArr.push('invoiceDate');

            // 抵质押物说明 collateralExplain
            (item.collateralExplain !== hasItem[0].collateralExplain) && itemArr.push(item);
            (item.collateralExplain !== hasItem[0].collateralExplain) && styleArr.push('collateralExplain');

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
  addAndEditModal('新增-现抵质押物信息');
}

// 修改
const edit = () => {
  const row = _this.voList.getSelectedRow();
  if (row.isDeleted) {
    _this.$Message.error('已删除数据，不可编辑！');
  } else {
    addAndEditModal('编辑-现抵质押物信息', row.collateralId);
  }
}

// 新增/修改 弹窗
const addAndEditModal = (titleTxt, id) => {
  _this.$openModal(<ContractAssetChangeCollateralListEdit voList={_this.voList} collateralId={id} newContractApplyId={props.newContractApplyId} />, {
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
    <Fieldset legend={"现抵质押物信息"} showArrow={true}>
      <DataTable
        dataFormId="assetchange-ContractAssetChangeCollateralList"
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

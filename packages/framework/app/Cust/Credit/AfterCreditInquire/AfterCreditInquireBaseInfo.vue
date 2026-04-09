<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import {DetailInfo, DataTable, Fieldset} from '@amix/components';

let _this = getCurrentInstance().proxy
const props = defineProps(["param"])
const state = reactive({
  managerId : null
})

const creditInquirerApplyId = props.param.creditInquirerApplyId

const formReadyInfo = (voInfo) => {
  _this.voInfo = voInfo
  let taskDefKey = props.param?.workflowTask?.taskDefKey;
  // 解决查看详情页面非只读
  if (props.param.readOnly) {
    if (props.param.isSupport === 'Y') {
      _this.voInfo.setItemVisible('managerName', true);
      _this.voInfo.setItemRequired('managerName', true);
    }
  } else {
    if (props.param.isSupport === 'Y') {
      _this.voInfo.setItemVisible('managerName', true);
      _this.voInfo.setItemRequired('managerName', true);
      if ( taskDefKey === 'AfterCreditInquire01') {
        if (!props.reading) {
          voInfo.setItemSuffix('managerName', (value, item) => {
            return appendManageInput();
          });
        }
      }
    }
  }

  if (taskDefKey === 'AfterCreditInquire04') {
    _this.voInfo.setValueReadonly('applyReason', true);
  }
}

const dataReadyInfo = (voInfo) => {
  _this.voInfo = voInfo;
  state.managerId = _this.voInfo.getValue('managerId');
  // 初始化项目经理
 getSignerList();
}

// 如果业务经理只有1个，则直接设置，否则需要用户选择
const getSignerList = () => {
  if (_this.voInfo.getData().managerId!=null) {
    return;
  }
  let url=`/dataform/data/list/customer-CreditManagerList/1=1/1=1/0-10`
  _this.$rest.post(url,{},null,'config')
      .then(res => {
        if (res.body.totalRowCount == 1) {
          _this.voInfo.setData({
            managerId: res.body.dataList[0].id,
            managerName: res.body.dataList[0].name
          });
        }
      })
      .catch(error => {
        console.log('error',error);
          // 处理异常
      })
}

const formReadyList = (voList) => {
  _this.voList = voList
  let taskDefKey = props.param?.workflowTask?.taskDefKey;
  if (!props.param.readOnly && !props.reading && taskDefKey === 'AfterCreditInquire01'){
    _this.voList.addButton([
      {
        type: 'primary',
        name: '选择合同',
        onClick: () => selectContract()
      }, {
        type: 'primary',
        name: '删除',
        onClick: () => deleteRecord()
      }
    ])
  }

  if (!props.param.readOnly && !props.reading && taskDefKey === 'AfterCreditInquire04'){
    _this.voList.addButton([
      {
        type: 'primary',
        name: '推送查询',
        onClick: () => pushInquire()
      }, {
        type: 'primary',
        name: '获取报告',
        onClick: () => getReport()
      }
    ])
  }

  _this.voList.setColumnTemplate('creditReportName', (text, record, i) => {
    return <a onClick={() => showReportFile(record)} >{text}</a>;
  });
  _this.voList.setColumnWidth(["idType"],"160px")
}

const showReportFile = (record) => {
  _this.voList.invoke('openReportFile', { data: record }).then((url) => {
    if(url){
      let userCode = _this.$cache.getUser().id;
      if (userCode) {
        url = url.replace('=userName', '=' + userCode);
      }
      _this.$flexTabs.open('文件预览','Cust/PreviewCreditReport/index',{
        pdfUrl:url,
        showBtn:0
      })
    }else{
      _this.$previewDocument({fileId:record.creditReportFileId,fileName:record.creditReportName})
    }
  }).catch(e => {
    _this.$Message.error(e.message)
  })
}

const idTypeOnChange = (record,code) => {
  let taskDefKey = props.param?.workflowTask?.taskDefKey;
  record.idType = code;
  if (!props.param.readOnly && !props.reading && taskDefKey === 'AfterCreditInquire04' && code === 'document_type26') {
    _this.voList.setCellEdit(record.creditInquirerId, ['idNo'])
    record.idNo = record.middleSignCode
  } else {
    if (!props.param.readOnly && !props.reading && taskDefKey === 'AfterCreditInquire04'
        && code === 'document_type16' && record.custCertificateType === 'document_type16') {
      record.idNo = record.custCertificateNo
    }
    _this.voList.setCellReadOnly(record.creditInquirerId, ['idNo'])
  }
}

const pushInquire = () => {
  const data=_this.voList.getData()
  _this.voList.saveData().then(() => {
    //  推送征信中台
    _this.voList.invoke('pushInquire',{data:data}).then(() => {
      _this.$Message.success("推送征信平台成功")
      _this.voList.refresh()
    }).catch(e=>{
      _this.voList.refresh()
      _this.$Message.error(e.message)
    })
  }).catch(e=>{
    _this.$Message.error(e.message)
  })
}

const getReport = () => {
  //获取报告
  const data=_this.voList.getData()
  _this.voList.invoke('receiveReport',{data:data}).then(() => {
    _this.$Message.success("获取报告成功")
    _this.voList.refresh()
  }).catch(e=>{
    _this.voList.refresh()

    _this.$Message.error(e.message)
  })
}

const formReadyListContract = (voList) => {
  _this.contractList = voList
}

const selectContract = () => {
  _this.$openModal(<DataTable
      dataFormId="contract-AfterCreditInquire_ContractPicker"
      params={{managerId:state.managerId}}
      openAdSearch={true}
      majorKey={'contractNo'}
      selectionType='multiple'
      formReady={formReadyListContract}
      pageSize={10}
      contextPath={'after'}
      title = '请选择合同'
  />, {
    title: '请选择合同',
    width:'60%',
    defaultButton: true,
    onOk(modal, component, btn) {
      const selectRows = _this.contractList.getSelectedRows();
      if(selectRows.length === 0){
        _this.$Message.error('请选择一条数据')
        return;
      }
      _this.$openLoading()
      _this.voList.invoke('generateCreditDetail',{dataList:selectRows,creditInquirerApplyId:creditInquirerApplyId}).then((res) => {
        _this.$closeLoading()
        _this.voList.refresh();
        modal.close();
      }).catch(e=>{
        _this.$closeLoading()
        _this.$Message.error(e.message)
      })
    }
  })
}

const deleteRecord = () => {
  const selectedRows = _this.voList.getSelectedRow();
  if(!selectedRows){
    _this.$Message.warn("请选择一条数据！");
    return;
  }
  if (selectedRows.length > 1) {
    _this.$Message.warn("请选择一条数据！");
    return;
  }
  _this.$Modal.confirm({
    title: '删除确认',
    content: '请确认是否删除该记录？',
    onOk: () => {
      _this.voList.deleteRow(selectedRows);
      _this.voList.refresh();
    }
  });
}

const dataReadyList = (voList) => {
  _this.voList = voList

  let idTypeDic = _this.voList.getColumnDict('idType')
      .filter(item => ['document_type16','document_type26','document_type1','document_type.6','document_type7','document_type8'].contains(item.code))
  _this.voList.setColumnDict('idType',idTypeDic)

  let taskDefKey = props.param?.workflowTask?.taskDefKey;
  if (!props.param.readOnly && !props.reading && taskDefKey === 'AfterCreditInquire04'){
    let idTypeEntDic = _this.voList.getColumnDict('idType')
        .filter(item => ['document_type16','document_type26'].contains(item.code))

    _this.voList.setColumnTemplate('idType', (text, record, index) => {
      if (record.custType == 1){
        return  <Select options={idTypeEntDic} readOnly={false} onChange={(value) => idTypeOnChange(record,value)} reading={false} value={text} isTable={true}/>
      }
    })

    let data = _this.voList.getData().filter(x => ['document_type26'].contains(x.idType))
    if (data && data.length > 0) {
      _this.voList.setCellEdit(data.map(x => {
        return x.creditInquirerId
      }), ['idNo'])
    }
  }
}

const tableOnChange = (record,code) => {
  let taskDefKey = props.param?.workflowTask?.taskDefKey;
  if (!props.param.readOnly && !props.reading && taskDefKey === 'AfterCreditInquire04' && code === 'idNo' && record.idType === 'document_type26'){
    if (!validateZhongZhengCode(record.idNo)) {
      _this.$Message.error("中征码填写错误")
    }
  }
}

/**
 * 中征码校验函数
 * @param {string} code 中征码字符串
 * @returns {boolean} 是否校验通过
 */
const validateZhongZhengCode = (code) => {
  // 1. 长度必须为16位
  if (typeof code !== 'string' || code.length !== 16) {
    return false;
  }

  // 2. 前14位应为字母或数字，最后2位为校验位（数字）
  const mainPart = code.substring(0, 14);
  const checkPart = code.substring(14);

  // 检查前14位是否均为字母或数字
  if (!/^[A-Za-z0-9]{14}$/.test(mainPart)) {
    return false;
  }

  // 检查校验位是否为数字
  if (!/^\d{2}$/.test(checkPart)) {
    return false;
  }

  // 3. 校验位计算
  const weightedFactors = [1, 3, 5, 7, 11, 2, 13, 1, 1, 17, 19, 97, 23, 29];
  let sum = 0;

  for (let i = 0; i < 14; i++) {
    const char = mainPart[i].toUpperCase();
    let value;

    // 映射字符到数值
    if (/[0-9]/.test(char)) {
      value = parseInt(char, 10);
    } else if (/[A-Z]/.test(char)) {
      value = char.charCodeAt(0) - 'A'.charCodeAt(0) + 10;
    } else {
      return false; // 非字母数字
    }

    sum += value * weightedFactors[i];
  }

  const remainder = sum % 97;
  const expectedA = 1 + remainder;
  const actualA = parseInt(checkPart, 10);

  return expectedA === actualA;
}



const appendManageInput = () => {
  return <DataTablePicker
      dataFormId="customer-CreditManagerList"
      pageSize={10}
      title='请选择项目经理'
      onOk={(e, row) => {
        row && _this.voInfo.setData({
          managerId: row.id,
          managerName: row.name,
          approver: row.name
        });
        state.managerId = row.id
        _this.voInfo.saveWithoutValidate()
      }}
      contextPath={'config'}
  />
}

const refreshData=()=>{
  return _this.voInfo.refresh();
}

const save = () => {
  return new Promise((resolve, reject) => {
    Promise.all([_this.voInfo.saveData(), _this.voList.saveData()]).then(res => {
      resolve()
    }).catch(e => {
      _this.$Message.error(e.message);
      reject(e)
    })
  })
}
const render = () => {
  return (
      <div>
        <DetailInfo
            dataFormId="customer-AfterCreditInquireBaseInfo"
            params={{creditInquirerApplyId: creditInquirerApplyId}}
            formReady={formReadyInfo}
            dataReady={dataReadyInfo}
            contextPath={'cust'}
            reading={props.reading || props.param.readOnly}
            saveMessageEnable={false}
        />
        <Fieldset legend="" >
          <DataTable
              dataFormId="customer-AfterCreditInquireList"
              params={{applyId: creditInquirerApplyId}}
              majorKey={'creditInquirerId'}
              formReady={formReadyList}
              dataReady={dataReadyList}
              onChange={tableOnChange}
              contextPath={'cust'}
              reading={props.reading}
              pageSize={20}
          />
          </Fieldset>
      </div>
)
}
defineExpose({
  save, refreshData
})
</script>

<style lang="less">
</style>

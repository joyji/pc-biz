<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo, Message, Upload} from "@amix/components"
import { truncateString } from '@/utils/functions';

const _this  = getCurrentInstance().proxy;

const props = defineProps(['param']);

onMounted(() => {
  console.log("FeeAdd页·······")
  console.log(props.param)
})

const state = reactive({
  lessorAccounts: [],
  docList: []
});
// 文件名称列样式
const styleObj = {display:'block',width:'200px',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'};
const itemVisible = (v1, v2) => {
  _this.voInfo.setItemVisible('oppositeAccount', v1);
  _this.voInfo.setItemVisible('oppositeBank', v1);
  _this.voInfo.setItemVisible('interbankNum', v1);
  _this.voInfo.setItemVisible('oppositeAccountNo', v1);
  _this.voInfo.setItemVisible('regaddressdetail', v1);
  _this.voInfo.setItemVisible('oppositeBankType', v1);
  if (v1) {
    _this.voInfo.addValidate('oppositeAccountNo', (value, object) => {
      return new Promise((resolve, reject) => {

        if (value === null || value === undefined || value === '') {
          resolve({passed: true});
        }

        if (!/^\d{8,30}$/.test(value)) {
          resolve({
            passed: false,
            message: "银行账号错误",
          });
        } else {
          resolve({passed: true});
        }

      })
    })
  } else {
    _this.voInfo.addValidate('oppositeAccountNo', (value, object) => {
      return new Promise((resolve, reject) => {
        resolve({passed: true});

      })
    })
  }


  _this.voInfo.setItemVisible('payeeNameDict', v2);
  _this.voInfo.setItemVisible('mineAccount', v2);
  _this.voInfo.setItemVisible('mineBank', v2);
  _this.voInfo.setItemVisible('mineAccountNo', v2);

}

const removeThirdLevelChildren = (obj, level = 1) => {
  if (Array.isArray(obj.children)) {
    obj.children = obj.children.map(child => {
      return removeThirdLevelChildren(child, level + 1)
    })
    if (obj.code === '110000' || obj.code === '120000' || obj.code === '310000' || obj.code === '500000' || level === 2) {
      delete obj.children
    }
  }
  return obj
}

const formReady = (voInfo) => {
  _this.voInfo = voInfo
  if (_this.voInfo.getValue("feeId") !== null && _this.voInfo.getValue("feeId") !== undefined){
    _this.voInfo.setValueReadonly("direct",true)
    _this.voInfo.setValueReadonly("feeType",true)
    _this.voInfo.setValueReadonly("stageCode",true)

  }
  getAccount()
  const addressDict = _this.voInfo.getDictItems('regaddressdetail')
  _this.voInfo.setItemDict('regaddressdetail', () => {
    return addressDict.map(i => removeThirdLevelChildren(i))
  })
  _this.voInfo.setItemOnChange('regaddressdetail', value => {
    changeCounterAccountCity(value)
  });
  _this.voInfo.setItemOnChange('payeeNameDict', value => {
    if (value !== null && value !== undefined) {
      const account = state.lessorAccounts.find(item => value === item.accountId)
      _this.voInfo.setData({
        payeeName: account.bankAccountAlias,
        mineAccount: account.bankAccountName,
        mineBank: account.bankName,
        mineAccountNo: account.accountNo
      });
    }
  });
}

const getAccount = () => {
  _this.$rest.post('/lawsuitcase/getLessorList', {

  }, null, 'after').then((res) => {
    if (res.code === '00000000' && res.data !== null && res.data !== undefined) {
      state.lessorAccounts = res.data
      const dict = res.data.map((item) => {
        return {
          code: item.accountId,
          name: item.bankAccountAlias
        };
      });
      _this.voInfo.setItemDict('payeeNameDict', () => dict)
      const feeId = _this.voInfo.getData().feeId;
      const payeeName = _this.voInfo.getData().payeeName;
      if (feeId !== null && feeId !== undefined) {
        const info = state.lessorAccounts.find(item => item.bankAccountAlias === payeeName)
        if (info !== null && info !== undefined) {
          _this.voInfo.setValue('payeeNameDict', info.accountId);
        }
      }
    }
  }).catch(e => {
    _this.$Notify.error(e.message);
  });
}

const changeCounterAccountCity = (value) => {
  const province = _this.voInfo.getDictItems('regaddressdetail').find(i => (i.code === value) ||
    (i.children && i.children.find(c => c.code === value)));
  if (province) {
    _this.voInfo.setValue('oppositeProvince', province.code)
  }
  _this.voInfo.setValue('oppositeCity', value)
}

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setValue("caseId", props.param.caseId);
  _this.voInfo.setValue("stageId", props.param.stageId);
  _this.voInfo.setValue("stageCode", props.param.stageCode);
  const city = _this.voInfo.getValue('oppositeCity');
  if (city !== null || city !== undefined) {
    _this.voInfo.setValue("regaddressdetail", city);
  }
  initDiectInfo();
  _this.voInfo.setItemOnChange('direct', (value) => {
    if (value === null || value === undefined) {
      itemVisible(false, false)
    }
    else if (value === 'pay_type.1') { // 收款
      _this.voInfo.setItemRequired('regaddressdetail', false);
      _this.voInfo.setItemRequired('oppositeBankType', false);
      _this.voInfo.setItemRequired('payeeNameDict', true);
      _this.voInfo.setItemRequired('mineAccount', true);
      _this.voInfo.setItemRequired('mineBank', true);
      _this.voInfo.setItemRequired('mineAccountNo', true);
      _this.voInfo.setItemRequired('oppositeAccountNo', false);
      _this.voInfo.setItemRequired('oppositeAccount', false);
      _this.voInfo.setItemRequired('oppositeBank', false);
      itemVisible(false, true)
    }
    else if (value === 'pay_type.2') { // 付款
      _this.voInfo.setItemRequired('regaddressdetail', false);
      _this.voInfo.setItemRequired('oppositeBankType', false);
      _this.voInfo.setItemRequired('payeeNameDict', false);
      _this.voInfo.setItemRequired('oppositeAccountNo', false);
      _this.voInfo.setItemRequired('oppositeAccount', false);
      _this.voInfo.setItemRequired('oppositeBank', false);
      _this.voInfo.setItemRequired('mineAccount', false);
      _this.voInfo.setItemRequired('mineBank', false);
      _this.voInfo.setItemRequired('mineAccountNo', false);
      itemVisible(true, false)
    }
  })

  _this.voInfo.setItemSuffix('interbankNum', () => {
    return (
      <DataTablePicker
        dataFormId="common-bankLine"
        pageSize={10}
        dataReady={dataReady1}
        contextPath='config'
        formReady={(volist)=>volist.addTemplate([<div style={{color:'red'}}>若查询不到开户行信息，请联系系统管理员</div>])}
        title='请选择开户行信息'
        onOk={(e, row) => {
          row && _this.voInfo.setData({
            oppositeBank: row.whlnam,// 开户行
            interbankNum: row.brdnbr,// 联行号
            oppositeProvince: row.pvccod,// 省
            oppositeCity: row.ctycod,// 市
            regaddressdetail: row.ctycod// 省市
          });
        }}
      />
    );
  });
}

const initDiectInfo = () => {
  const direct = _this.voInfo.getData().direct;
  if (direct !== null && direct !== undefined && direct === 'pay_type.1') {
    _this.voInfo.setReadingMode('feeType', true)
    _this.voInfo.setReadingMode('direct', true)

    _this.voInfo.setItemRequired('regaddressdetail', false);
    _this.voInfo.setItemRequired('oppositeBankType', false);
    _this.voInfo.setItemRequired('payeeNameDict', true);
    _this.voInfo.setItemRequired('mineAccount', true);
    _this.voInfo.setItemRequired('mineBank', true);
    _this.voInfo.setItemRequired('mineAccountNo', true);
    _this.voInfo.setItemRequired('oppositeAccountNo', false);
    _this.voInfo.setItemRequired('oppositeAccount', false);
    _this.voInfo.setItemRequired('oppositeBank', false);
    itemVisible(false, true)
  } else {
    _this.voInfo.setItemRequired('regaddressdetail', false);
    _this.voInfo.setItemRequired('oppositeBankType', false);
    _this.voInfo.setItemRequired('payeeNameDict', false);
    _this.voInfo.setItemRequired('oppositeAccountNo', false);
    _this.voInfo.setItemRequired('oppositeAccount', false);
    _this.voInfo.setItemRequired('oppositeBank', false);
    _this.voInfo.setItemRequired('mineAccount', false);
    _this.voInfo.setItemRequired('mineBank', false);
    _this.voInfo.setItemRequired('mineAccountNo', false);
    itemVisible(true, false)
  }
}

const dataReady1 = (voList) => {
  _this.voList = voList
  _this.voList.getData().forEach(element => {
    element.pvccod = element.pvccod + '0000'
  });
  // 省份
  _this.pvccodDictItems = _this.voList.getColumnDict('pvccod')
  const pvccodDictItems1 = _this.pvccodDictItems.filter(item => item.sortCode.length === 2)
  _this.voList.setColumnDict('pvccod', pvccodDictItems1)
  // 城市
  _this.ctycodDictItems = _this.voList.getColumnDict('ctycod')
  const ctycodDictItems1 = _this.pvccodDictItems.filter(item => item.sortCode.length === 4 || item.code !== '110000' || item.code !== '120000' || item.code !== '310000' || item.code !== '500000')
  _this.voList.setColumnDict('ctycod', ctycodDictItems1)
}


const save = (cb) => {
  const paymentAmt = _this.voInfo.getData().paymentAmt; // 已收付金额
  const feeAmt = _this.voInfo.getData().feeAmt; // 费用金额
  if (feeAmt < paymentAmt) {
    _this.$Message.error('费用金额必须大于等于已收付金额，请核验。');
    return null;
  }
  // _this.voInfo.saveData((err, values) => {
  //   cb(err, values)
  // })
}

const getData = () => {
  return _this.voInfo.getData()
}

const getDocListData = () => {
  return _this.voFileList.getData()
}

const validate = (cb) => {
  return _this.voInfo.validate(cb);
}

const fileDataReady = (voList) => {

}

const fileFormReady = (voFileList) => {
  _this.voFileList = voFileList;
  _this.voFileList.setColumnTemplate('docName', (text, record, i) => {
    let {truncatedStr,showTooltip} = truncateString(text, 55)
          return <>{showTooltip?<Tooltip title={text}><a onClick={() => look(record)}>{truncatedStr}</a></Tooltip>:<a onClick={() => look(record)}>{record.docName}</a>}</>
   
  });

  _this.voFileList.addTemplate([
    <Upload
        action={`/lawsuitcase/upload`}
        onChange={onChangeUploadFile}
        name={"上传"}
        buttonType={'上传'}
    />
  ])
  _this.voFileList.addButton([{
        name: '删除',
        type: 'secondary',
        selectBind: true,
        onClick: del
      },{
        name: '批量下载',
        type: 'secondary',
        onClick: downloadMethod
      }]
  )
}

const del = () => {
  _this.$Modal.confirm({
    title: '删除提示',
    content: '是否确认删除',
    onOk: () => {
      let selectedRows = _this.voFileList.getSelectedRows();
      let feeDocIds = selectedRows.map(item=>item.feeDocId);
      if (feeDocIds.length > 0) {
        _this.$rest.post('/lawsuitcase/delCaseDoc',
            feeDocIds
        ).then((res) => {
          _this.voFileList.removeRows(selectedRows);
        }).catch(e => {
          _this.$Notify.error(e.message);
        });
      }else{
        _this.voFileList.removeRows(selectedRows);
      }
    },
    onCancel() {
    }
  })

}

const currentDate = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0'); // 月份是从0开始的
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
}

const downloadMethod = () => {
  let selectedRows = _this.voFileList.getSelectedRows();
  if (selectedRows.length === 0) {
    selectedRows = _this.voFileList.getData()
  }

  const fileIds = selectedRows.map((row) => row.fileId);
  if (fileIds.length > 0) {
    if (fileIds.length > 1) {
      const params = {
        fileIds,
        downloadName : props.param.customerName+"-"+currentDate()+'.zip'
      }
      _this.$rest.download(`/file/opr/downloadPacketByFileIds`, 'post' ,params,{},'default','config').then(res=>{
        _this.$Message.success('下载成功！')
      }).catch(e=>{
        _this.$Message.error(e.message||'下载失败！')
      });
    }else {
      _this.$rest.download(`/file/opr/downloadFileByFileId/${fileIds[0]}`, 'get' ,{},{},{},'config').then(res=>{
        _this.$Message.success('下载成功！')
      }).catch(e=>{
        _this.$Message.error(e.message||'下载失败！')
      });
    }
  }
}


const look = (record) => {
  _this.$previewDocumentOnModal({ fileId: record.fileId, fileName: record.docName })
}

const downLoad = (text, record, i) => {
  _this.$rest.download(`/lawsuitcase/download/${record.fileId}`, "get", {}, undefined, 'default', 'after');
}



const onChangeUploadFile = (handleType, file, obj) => {
  console.log("上传回调")
  console.log(handleType, file, obj)
  if (handleType === 'done') {
    if (obj.fileList && obj.fileList.length > 0) {
      const item = obj?.fileList?.[0]?.response?.data;
      console.log(JSON.stringify(item) + "=================================")
      const feeId = _this.voInfo.getData().feeId;
      const doc = {
        'docName': item?.fileName, 'fileId': item?.fileId, 'createdName': item?.createdBy,
        'createdTime': item?.createdTime, 'relationType': 'fee',
      }
      state.docList.push(doc)
      _this.voFileList.addRow(doc)
    }
  }
  if (handleType == 'error') {
    _this.$closeLoading()

    //判断是否触发了请求
    if (file && file.error && file.error.message) {
      _this.$Message.error(file.error.message)
    } else {
      _this.$Message.error("导入失败: 文件校验不通过!")
    }
  }
}

const _render = () => {
  return (
      <div>
        <DetailInfo
            dataFormId="lawsuitcase-feeAdd"
            dataReady={dataReady}
            formReady={formReady}
            contextPath="after"
            params={{ feeId: props.param.feeId }}
        />
        <Fieldset legend="附件">

          <DataTable
              dataFormId="lawsuitcase-file_upload"
              formReady={fileFormReady}
              dataReady={fileDataReady}
              contextPath="after"
              selectionType="multiple"
              canSelect={true}
              disableAutoScroll={true}
              pageSize={0}
              params={{ relationId: props.param.feeId }}
          />
        </Fieldset>
      </div>
  )
}
defineExpose({
  // 暴露方法供父组件调用
  getData,
  save,
  validate,
  getDocListData
})
</script>

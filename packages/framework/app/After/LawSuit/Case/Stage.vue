<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>
import { DetailInfo ,Upload} from "@amix/components"
import LawyerAdd from "./Add/LawyerAdd.vue";
import GovAdd from "./Add/GovAdd.vue";
import FeeAdd from "./Add/FeeAdd.vue";
import AddStageLaw from "./AddStageLaw.vue";
import { truncateString } from '@/utils/functions';

const _this  = getCurrentInstance().proxy;

const props = defineProps(['param']);

const state = reactive({
  edit: true
});

onMounted(() => {
  console.log("阶段详情...")
  console.log("stage onMounted data:" + JSON.stringify(props.param))
  if(props.param.readOnly){
    state.edit = false;
  }else{
    state.edit = props.param.stageCode === props.param.currentCaseStage;
  }
});

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
}

const lawbookDataReady = (voInfo) => {
  _this.voLawbookInfo = voInfo
}


const fileFormReady = (voList) => {
  _this.voFileFormList = voList
  _this.voFileFormList.setColumnTemplate('docName', (text, record, i) => {
    let {truncatedStr,showTooltip} = truncateString(text, 80)
          return <>{showTooltip?<Tooltip title={text}><a onClick={() => look(record)}>{truncatedStr}</a></Tooltip>:<a onClick={() => look(record)}>{record.docName}</a>}</>

  });

  if (state.edit){
    _this.voFileFormList.addTemplate([
      <Upload
          action={`/lawsuitcase/upload/${props.param.caseId}/${props.param.stageId}`}
          onChange={onChangeUploadFile}
          name={"上传"}
          buttonType={'上传'}
      />
    ])
  }
  if (state.edit){
    _this.voFileFormList.addButton([{
          name: '删除',
          type: 'secondary',
          onClick: del
        },{
          name: '批量下载',
          type: 'secondary',
          onClick: downloadMethod
        }]
    )
  }else {
    _this.voFileFormList.addButton([{
          name: '批量下载',
          type: 'secondary',
          onClick: downloadMethod
        }]
    )
  }

}

const fileDataReady = (voList) => {

}

const look = (record) => {
  debugger
  console.log("..............+"+JSON.stringify(record))
  _this.$previewDocument({ fileId: record.fileId, fileName: record.docName })
}

const downLoad = (text, record, i) => {
  _this.$rest.download(`/lawsuitcase/download/${record.fileId}`, "get");
}

const del = () => {
  let selectedRows = _this.voFileFormList.getSelectedRows();
  if (selectedRows.length > 0) {
    _this.$Modal.confirm({
      title: '删除提示',
      content: '是否确认删除',
      onOk: () => {

        let feeDocIds = selectedRows.map(item => item.feeDocId);
        if (feeDocIds.length > 0) {
          _this.$rest.post('/lawsuitcase/delCaseDoc',
              feeDocIds
          ).then((res) => {
            _this.voFileFormList.removeRows(selectedRows);
          }).catch(e => {
            _this.$Notify.error(e.message);
          });
        } else {
          _this.voList.removeRows(selectedRows);
        }

      },
      onCancel() {
      }
    })
  } else {
    _this.$Message.warn("请选中一条记录");
  }
}



const save = (cb) => {
  _this.voInfo.saveData((err, values) => {
    cb(err, values)
  })
}

// 代理律师
const lawyerFormReady = (voList) => {
  _this.voLawyerList = voList
  if (state.edit) {
    _this.voLawyerList.addButton(
      [
        {
          name: '新增',
          type: "primary",
          onClick: addLawyer,
        },
        {
          name: '修改',
          type: "primary",
          onClick: updateLawyer
        },
        {
          name: '删除',
          type: "primary",
          onClick: delLawyer
        }
      ]
    )
  }
}
const addLawyer = () => {
  _this.$openModal(<LawyerAdd param={{ ...props.param, lawyerId: 'x' }} />, {
    defaultButton: true,
    title: '代理律师信息维护',
    width: '50%',
    onOk: (modal, component, btn) => {
      component.save((err, values) => {
        if (err != null) {
          _this.$Message.error(err.message);
        } else {
          modal.close()  // 请求成功处理"
        }
        _this.voLawyerList.refresh();
        console.log(err, values)
      })
    },
    onCancel: (a, b) => {
    }
  });
}
const updateLawyer = () => {
  const selectedRows = _this.voLawyerList.getSelectedRows();
  if (selectedRows.length === 1) {
    _this.$openModal(<LawyerAdd param={{ ...props.param, lawyerId: selectedRows[0].lawyerId }} />, {
      defaultButton: true,
      title: '代理律师信息维护',
      width: '50%',
      onOk: (modal, component, btn) => {
        component.save((err, values) => {
          if (err != null) {
            _this.$Message.error(err.message);
          } else {
            modal.close()  // 请求成功处理"
          }
          _this.voLawyerList.refresh();
          console.log(err, values)
        })
      },
      onCancel: (a, b) => {
      }
    });
  } else {
    _this.$Message.warn("请选中一条记录");

  }
}
const delLawyer = () => {
  const selectedRows = _this.voLawyerList.getSelectedRows();
  if (selectedRows.length > 0 ) {
    _this.$Modal.confirm({
      title: "删除提示",
      content: "是否确认删除",
      onOk: () => {
        _this.voLawyerList.deleteRows(selectedRows)
      },
      onCancel() {
      }
    })
  } else {
    _this.$Message.warn("请选中一条记录");
  }
}
const lawyerDataReady = (voList) => {
};
// 受理机关信息
const govFormReady = (voList) => {
  _this.voGovList = voList
  _this.voGovList.setColumnTemplate('address', (text, record, i) => {
    return (
        <AutoTooltip title={text}>
          <div style={{ width: '400px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{text}</div>
        </AutoTooltip>
    );
  });
  if (state.edit) {
    _this.voGovList.addButton(
      [
        {
          name: '新增',
          type: "primary",
          onClick: addGov
        },
        {
          name: '修改',
          type: "primary",
          onClick: updateGov
        },
        {
          name: '删除',
          type: "primary",
          onClick: delGov
        }
      ]
    )
  }
}
const addGov = () => {

  _this.$openModal(<GovAdd param={{ ...props.param, govId: 'x' }} />, {
    defaultButton: true,
    title: '受理机关信息维护',
    width: '50%',
    onOk: (modal, component, btn) => {
      component.save((err, values) => {
        if (err != null) {
          _this.$Message.error(err.message);
        } else {
          modal.close()  // 请求成功处理"
        }
        _this.voGovList.refresh();
        console.log(err, values)
      })
    },
    onCancel: (a, b) => {
    }
  });
}
const updateGov = () => {
  const selectedRows = _this.voGovList.getSelectedRows();
  if (selectedRows.length === 1) {
    _this.$openModal(<GovAdd param={{ ...props.param, govId: selectedRows[0].govId }} />, {
      defaultButton: true,
      title: '受理机关信息维护',
      width: '50%',
      onOk: (modal, component, btn) => {
        component.save((err, values) => {
          if (err != null) {
            _this.$Message.error(err.message);
          } else {
            modal.close()  // 请求成功处理"
          }
          _this.voGovList.refresh();
          console.log(err, values)
        })
      },
      onCancel: (a, b) => {
      }
    });
  } else {
    _this.$Message.warn("请选中一条记录");

  }
}
const delGov = () => {
  const selectedRows = _this.voGovList.getSelectedRows();
  if (selectedRows.length > 0) {
    _this.$Modal.confirm({
      title: "删除提示",
      content: "是否确认删除",
      onOk: () => {
        _this.voGovList.deleteRows(selectedRows)
      },
      onCancel() {
      }
    })
  } else {
    _this.$Message.warn("请选中一条记录");
  }
}
const govDataReady = (voList) => {
};
// 费用信息
const feeFormReady = (voList) => {
  _this.voFeeList = voList
  _this.voFeeList.setColumnTemplate('feeDesc', (text, record, i) => {
    return (
        <AutoTooltip title={text}>
          <div style={{ width: '400px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{text}</div>
        </AutoTooltip>
    );
  });
  if (props.param.currentCaseStage === 'Withdraw' || props.param.currentCaseStage === 'End') {
    return;
  }
  _this.voFeeList.setColFixed(['stageCode','feeNo','feeType'],'left')

  let addFeeBtnStyle = {}
  if (!state.edit) {
    addFeeBtnStyle = { display: "none" };
  }
if(props.param.readOnly){
  return
}
  _this.voFeeList.addButton(
    [
      {
        name: '新增',
        type: "primary",
        onClick: addFee,
        style: addFeeBtnStyle
      },
      {
        name: '修改',
        type: "primary",
        onClick: updateFee
      },
      {
        name: '删除',
        type: "primary",
        onClick: delFee
      }
    ]
  )
}

const addFee = () => {
  _this.$openModal(<FeeAdd param={{ ...props.param, feeId: 'x' }} />, {
    defaultButton: true,
    title: '费用详情',
    width: '900px',
    onOk: (modal, component, btn) => {
      component.validate((err) => {
        if (!err) {
          const feeData = component.getData();
          const docListData = component.getDocListData();
          const paymentAmt = feeData.paymentAmt; // 已收付金额
          const feeAmt = feeData.feeAmt; // 费用金额
          // if (feeAmt < paymentAmt){
          //   _this.$Message.error('费用金额必须大于等于已收付金额，请核验。');
          //   return null;
          // }
          _this.$openLoading('',2000)
          _this.$rest.post('/lawsuitcase/saveCaseFee', {
            ...feeData,
            "docList":JSON.stringify(docListData)
          }, null, 'after').then((res) => {
            _this.$closeLoading()
            if (res.code === '00000000') {
              _this.voFeeList.refresh();
              _this.voFileFormList.refresh();
              modal.close()  // 请求成功处理"
            }
          }).catch(e => {
            _this.$closeLoading()

            _this.$Notify.error(e.message);
          });
        }
      })
      // component.save((err)=>{
      //   if(err!=null){
      //     _this.$Message.error(err.message);
      //   }else{
      //     _this.voFeeList.refresh();
      //     modal.close()  // 请求成功处理"
      //   }
      //
      // })
    },
    onCancel: (a, b) => {
    }
  });
}
const updateFee = () => {
  const selectedRows = _this.voFeeList.getSelectedRows();
  if (selectedRows.length === 1) {
    const feeIds = selectedRows.map((row) => row.feeId)
    _this.voFeeList.invoke('updateValidate', {feeIds: feeIds, ...props.param}).then((res) => {
      _this.$openModal(<FeeAdd param={{...props.param, feeId: selectedRows[0].feeId}}/>, {
        defaultButton: true,
        title: '费用详情',
        width: '900px',
        onOk: (modal, component, btn) => {
          component.validate((err) => {
            if (!err) {
              const feeData = component.getData();
              const docListData = component.getDocListData();
              const paymentAmt = feeData.paymentAmt; // 已收付金额
              const feeAmt = feeData.feeAmt; // 费用金额
              if (feeAmt < paymentAmt) {
                _this.$Message.error('费用金额必须大于等于已收付金额，请核验。');
                return;
              }

              _this.$rest.post('/lawsuitcase/saveCaseFee', {
                ...feeData,
                "docList": JSON.stringify(docListData)
              }, null, 'after').then((res) => {
                if (res.code === '00000000') {
                  _this.voFeeList.refresh();
                  _this.voFileFormList.refresh();
                  modal.close()  // 请求成功处理"
                }
              }).catch(e => {
                _this.$Notify.error(e.message);
              });
            } else {
              // _this.$Message.error('信息录入不完整或录入有误，请检查。');
            }
          })
        },
        onCancel: (a, b) => {
        }
      });
    }).catch(e => {
      _this.$Message.error(e.message);
    })


  } else {
    _this.$Message.warn("请选中一条记录");
  }
}
const delFee = () => {
  const selectedRows = _this.voFeeList.getSelectedRows();
  if (selectedRows.length > 0) {
    // if (selectedRows[0].direct !== 'pay_type.2') {
    //   if ((props.param.currentCaseStage === 'Withdraw' || props.param.currentCaseStage === 'End') || (selectedRows[0].paymentAmt !== 0)) {
    //     _this.$Message.error("当前案件诉讼阶段为" + props.param.currentCaseStageName + "阶段，" +
    //       "不能删除" + props.param.stageName + "阶段收付方向为收款的费用信息。");
    //     return;
    //   }
    //   if (selectedRows[0].mineConfirmRsult !== 'N') {
    //     _this.$Message.error("该笔费用我司正在确认中或支付中，不可删除。");
    //     return;
    //   }
    //   if (selectedRows[0].paymentAmt !== null && selectedRows[0].paymentAmt > 0) {
    //     _this.$Message.error("该笔费用已支付或已核销或部分核销，不可删除。");
    //     return;
    //   }
    // }else {
    //   _this.$Message.error("当前案件诉讼阶段为" + props.param.currentCaseStageName + "阶段，" +
    //       "不能删除" + props.param.stageName + "阶段收付方向为付款的费用信息。");
    //   return;
    // }
    const feeIds = selectedRows.map((row) => row.feeId)
    _this.voFeeList.invoke('Validate', {feeIds: feeIds,...props.param}).then((res) => {
      _this.$Modal.confirm({
        title: "删除提示",
        content: "是否确认删除",
        onOk: () => {
          _this.voFeeList.deleteRows(selectedRows)
        },
        onCancel() {
        }
      })
    }).catch(e => {
      _this.$Message.error(e.message);
    })
}else {
    _this.$Message.warn("请选中一条记录");
  }}
const feeDataReady = (voList) => {
};

const addStage = () => {
  _this.$rest.post('/lawsuitcase/checkCaseStageSubmit', {
    "caseId": props.param.caseId
  }, null, 'after').then((res) => {
    if (res.data != null && res.data !== undefined) {
      if (!res.data.stageVerfied) {
        _this.$Message.warn("当前案件" + res.data.stageName + "信息录入不完整或录入有误，请检查。")
      } else {
        addStageLawParam();
      }
    }
  }).catch(e => {
    _this.$Notify.error(e.message);
  });
}

const addStageLawParam = () => {
  const addStageLawParam = { "caseId": props.param.caseId }
  _this.$openModal(<AddStageLaw param={addStageLawParam} />, {
    defaultButton: true,
    title: '新增诉讼阶段',
    width: '480px',
    addStageLawParam,
    onOk: (modal, component, btn) => {
      component.save().then(data => {
        modal.close();
        _this.$emit('addLaw', data)
      }).catch(e => {
      });
    },
    onCancel: (a, b) => {
    }
  });
}

const delStage = () => {
  _this.$Modal.confirm({
    title: "提示",
    content: "确认删除当前阶段嘛？",
    onOk: () => {
      const data = {}
      data.stageId = props.param.stageId
      data.stageCode = props.param.stageCode
      _this.$emit('delLaw', data)
    },
    onCancel: () => {
    }
  })

}
const handleBaseInfoChange = (a, b, c) => {

  _this.$rest.post('/lawsuitcase/saveStage', {
    ...c
  }, null, 'after').then((res) => {

  }).catch(e => {
    _this.$Notify.error(e.message);
  });
}

const cancel = () => {
  _this.$flexTabs.close(props.param.__id)
}

const quickSave = () => {
  const data = getBaseInfo();
  const caseId = getCaseId()
  saveStageSubmit('quickSaveStage');
}

const getBaseInfo = () => {
  return _this.voInfo.getData()
}

const getVoLawbookInfo = () => {
  return _this.voLawbookInfo.getData()
}

const getCaseId = () => {
  return props.param.caseId;
}

const caseBaseInfoValidate = (cb) => {
  _this.voInfo.validate(cb, _this.voInfo.getData(), true)
}

const voLawbookInfoValidate = (cb) => {
  _this.voLawbookInfo.validate(cb, _this.voLawbookInfo.getData(), true)
}

const saveInfo = () => {
  caseBaseInfoValidate((error) => {
    if (!error) {
      voLawbookInfoCheck("save");
    } else {
      _this.$Message.warn("信息录入不完整或录入有误，请检查。")
    }
  })
}

const tmpSave = () => {

  saveStageSubmit('saveStage','save');

}

const submitInfo = () => {
  _this.$Modal.confirm({
    title: '请确认',
    content: '请确认是否继续提交？',
    onOk: () => {
      caseBaseInfoValidate((error) => {
        if (!error) {
          voLawbookInfoCheck("submit");
        } else {
          _this.$Message.warn("信息录入不完整或录入有误，请检查。")
        }
      })
    }
  });
}

const voLawbookInfoCheck = (type) => {
  voLawbookInfoValidate((error) => {
    if (!error) {
      if (getVoLawbookInfo().judgementMethod === 'Withdraw') {
        _this.$Modal.confirm({
          title: "提示",
          content: "案件阶段判决方式更新为撤诉并保存成功后，该案件信息后续不可编辑，请确认是否继续？",
          onOk: () => {
            saveStageSubmit('saveStage',type);
          },
          onCancel: () => {

          }
        })
      } else {
        saveStageSubmit('saveStage',type);
      }
    } else {
      _this.$Message.warn("信息录入不完整或录入有误，请检查。")
    }
  })
}

const onChangeUploadFile = (handleType, file, obj) => {
  if (handleType === 'done') {
    if (obj.fileList && obj.fileList.length > 0) {
      Message.info('上传成功')
    } else if (fileStatus === 'uploading') {
      console.log('uploading')
    } else {
      Message.info('上传失败')
    }
  }
  _this.voFileFormList.refresh();

}

const saveStageSubmit = (path,type) => {
  const baseData = getBaseInfo();
  const voLawbookData = getVoLawbookInfo();
  const data = { ...baseData, ...voLawbookData }

  _this.$rest.post('/lawsuitcase/' + path, {
    ...data
  }, null, 'after').then((res) => {
    _this.$Message.success("操作成功");
    if (path === 'saveStage') {
      _this.$refresh()
    }
    if(type === 'submit'){
      _this.$flexTabs.close(props?.param?.__id);
      props?.param?.preId && _this.$flexTabs.refresh(props?.param?.preId);
    }
  }).catch(e => {
    _this.$Notify.error(e.message);
  });
}


const downloadMethod = () => {
  let selectedRows = _this.voFileFormList.getSelectedRows();
  if (selectedRows.length === 0) {
    selectedRows = _this.voFileFormList.getData()
  }

  const fileIds = selectedRows.map((row) => row.fileId);
  if (fileIds.length > 0) {
    if (fileIds.length > 1) {
      const params = {
        fileIds,
        downloadName : props.param.caseNo+"-"+currentDate()+'.zip'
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

const currentDate = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0'); // 月份是从0开始的
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
}

const _render = () => {
  return <div>
    {state.edit && <div className="case-toFixed">
      <Button onClick={addStage} type="primary"  class="addStage">
        新增阶段
      </Button>
      <Button onClick={delStage} type="primary" class="dlbtn">
        删除阶段
      </Button>
      <Button onClick={tmpSave} type="primary" class="dlbtn">
        暂存
      </Button>
      <Button onClick={saveInfo} type="primary" class="dlbtn">
        保存
      </Button>
      <Button onClick={submitInfo} type="primary" class="dlbtn">
        提交
      </Button>
    </div>}
    <div class={'ro-tabs-content'}  style={{marginTop:!state.edit?'0px':'60px',height:!state.edit?'calc(100vh - 150px)':'calc(100vh - 210px)'}}>
    <Fieldset legend="基本信息">
      <DetailInfo
        dataFormId="lawsuitcase-stageBaseInfo"
        dataReady={dataReady}
        reading={!state.edit}
        contextPath="after"
        // onValuesChange={handleBaseInfoChange}
        params={{ stageId: props.param.stageId }}
      />
    </Fieldset>
    <Fieldset legend="代理律师信息">
      <DataTable
        dataFormId="lawsuitcase-lawyer"
        formReady={lawyerFormReady}
        dataReady={lawyerDataReady}
        contextPath="after"
        selectionType="multiple"
        params={{ caseId: props.param.caseId, stageId: props.param.stageId }}
      />
    </Fieldset>
    <Fieldset legend="受理机关信息">
      <DataTable
        dataFormId="lawsuitcase-gov"
        formReady={govFormReady}
        dataReady={govDataReady}
        hiddenTooltipColumns={['address']}
        contextPath="after"
        selectionType="multiple"
        params={{ caseId: props.param.caseId, stageId: props.param.stageId }}
      />
    </Fieldset>
    <Fieldset legend="费用信息">
      <DataTable
        dataFormId="lawsuitcase-fee"
        formReady={feeFormReady}
        dataReady={feeDataReady}
        contextPath="after"
        hiddenTooltipColumns={['feeDesc']}
        selectionType="multiple"
        params={{ caseId: props.param.caseId, stageId: props.param.stageId }}
      />
    </Fieldset>
    <Fieldset legend="法律文书">
      <DetailInfo
        dataFormId="lawsuitcase-lawbook"
        dataReady={lawbookDataReady}
        reading={!state.edit}
        contextPath="after"
        // onValuesChange={handleBaseInfoChange}
        params={{ stageId: props.param.stageId }}
      />
    </Fieldset>
    <Fieldset legend="附件">
      <DataTable
          dataFormId="lawsuitcase-file_upload_list"
          formReady={fileFormReady}
          dataReady={fileDataReady}
          contextPath="after"
          selectionType="multiple"
          canSelect={true}
          // reading={!state.edit}
          params={{relationType:'fee',caseId:props.param.caseId,stageId: props.param.stageId}}
      />
    </Fieldset>
    </div>
  </div>
}
defineExpose({
  // 暴露方法供父组件调用
  save
})
</script>
<style lang='less'>
.addStage {
  margin-left: 20px;
}
.dlbtn {
  margin-left: 10px;
}
</style>

<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

import FulfilAdd from "./Add/FulfilAdd.vue";
import FulfilDetail from "./Add/FulfilDetail.vue";

const _this  = getCurrentInstance().proxy;

const props = defineProps(['param']);

const state = reactive({
  btnDisable: true
});

onMounted(() => {
  console.log("执行详情...")
  console.log(props.param)

  const currentCaseStage = props.param.currentCaseStage;
  if(props.param.readOnly){
    state.btnDisable = false;
  }else{
    if (currentCaseStage === 'Withdraw' || currentCaseStage === 'End') {
    state.btnDisable = false;
  }
  }
  
});

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.setColumnTemplate("reference", (text, record, i) => {
    return (
      <div>
        <a onClick={() => toDetal(record)}>{text}</a>
      </div>
    )
  })

  if (!state.btnDisable) {
    return;
  }
  _this.voList.addButton(
    [
      {
        name: "新增",
        type: "primary",
        onClick: add
      },
      {
        name: "修改",
        type: "primary",
        onClick: update
      },
      {
        name: "删除",
        type: "primary",
        onClick: del
      }
    ]
  )
}

const dataReady = (voList) => {
};


const toDetal = (record) => {
  _this.$openModal(<FulfilDetail param={{ ...props.param, fulfitId: record.fulfitId }} />, {
    defaultButton: true,
    title: '执行详情',
    width: '50%'
  });
}

const add = () => {

  _this.$openModal(<FulfilAdd param={{ ...props.param, fulfitId: 'x' }} />, {
    defaultButton: true,
    title: '新增执行',
    width: '900px',
    onOk: (modal, component, btn) => {
      component.validate((err) => {
        if (!err) {
          const fulfilData = component.getData();
          const docListData = component.getDocListData();
          if (fulfilData.closingMethod === 'Finish') {
            _this.$Modal.confirm({
              title: "提示",
              content: "案件阶段执行结案方式更新为执行完毕终结并保存成功后，该案件信息后续不可编辑，请确认是否继续？",
              onOk: () => {
                _this.$rest.post('/lawsuitcase/saveCaseFulfil', {
                  ...fulfilData,
                  "docList": JSON.stringify(docListData)
                }, null, 'after').then((res) => {
                  if (res.code === '00000000') {
                    _this.voList.refresh();
                    _this.$refresh();
                    modal.close()  // 请求成功处理"
                  }
                }).catch(e => {
                  _this.$Notify.error(e.message);
                });
              },
            });
          }else {
            _this.$rest.post('/lawsuitcase/saveCaseFulfil', {
              ...fulfilData,
              "docList": JSON.stringify(docListData)
            }, null, 'after').then((res) => {
              if (res.code === '00000000') {
                _this.voList.refresh();
                _this.$refresh();
                modal.close()  // 请求成功处理"
              }
            }).catch(e => {
              _this.$Notify.error(e.message);
            });
          }
        } else {
          _this.$Message.error('信息录入不完整或录入有误，请检查。');
        }
      })
    },
    onCancel: (a, b) => {
    }
  });
}
const update = () => {

  const selectedRows = _this.voList.getSelectedRows();
  if (selectedRows.length === 1) {
    _this.$openModal(<FulfilAdd param={{ ...props.param, fulfitId: selectedRows[0].fulfitId }} />, {
      defaultButton: true,
      title: '修改执行',
      width: '900px',
      onOk: (modal, component, btn) => {
        component.validate((err) => {
          if (!err) {
            const fulfilData = component.getData();
            const docListData = component.getDocListData();

            _this.$rest.post('/lawsuitcase/saveCaseFulfil', {
              ...fulfilData,
              "docList":JSON.stringify(docListData)
            }, null, 'after').then((res) => {
              if (res.code === '00000000') {
                _this.voList.refresh();
                modal.close()  // 请求成功处理"
              }
            }).catch(e => {
              _this.$Notify.error(e.message);
            });
          } else {
            _this.$Message.error('信息录入不完整或录入有误，请检查。');
          }
        })

        // component.save((err, values) => {
        //   if (err != null) {
        //     _this.$Message.error(err.message);
        //   } else {
        //     _this.voList.refresh();
        //     modal.close()  // 请求成功处理"
        //   }
        // })
      },
      onCancel: (a, b) => {
      }
    });
  } else {
    _this.$Message.warn("请选中一条记录");

  }

}
const del = () => {
  const selectedRows = _this.voList.getSelectedRows();
  if (selectedRows.length > 0) {
    _this.$Modal.confirm({
      title: "删除提示",
      content: "是否确认删除",
      onOk: () => {
        _this.voList.deleteRows(selectedRows)
      },
      onCancel() {

      }
    })
  } else {
    _this.$Message.warn("请选中一条记录");
  }

}

const tableRefresh = () => {
  _this.voList.refresh()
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

const _render = () => {
  return <div>
    {state.btnDisable && <div className="case-toFixed"><Button onClick={delStage} type="primary" class="addStage">
      删除阶段
    </Button></div>}
    <div style={{marginTop:state.btnDisable?'60px':'0px'}}></div>
    <DataTable
      dataFormId="lawsuitcase-fulfil"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      selectionType="multiple"
      params={{ caseId: props.param.caseId }}
    />
  </div>
}
</script>
<style lang='less'>
.addStage {
  margin-left: 20px;
}
</style>

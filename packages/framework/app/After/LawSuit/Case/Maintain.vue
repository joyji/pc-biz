<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

import MaintainAdd from './Add/MaintainAdd.vue';
import AddStageLaw from './AddStageLaw.vue';

const _this  = getCurrentInstance().proxy;

const props = defineProps(['param']);

const state = reactive({
  btnDisable: true
});

onMounted(() => {
  const currentCaseStage = props.param.currentCaseStage;
  if(props.param.readOnly){
    state.btnDisable = false
  }else{
    if (currentCaseStage === 'Withdraw' || currentCaseStage === 'End' || currentCaseStage === 'Fulfit') {
    state.btnDisable = false;
  }
  }
 
});

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.setColumnTemplate('contractNo', (text, record, i) => {
    return <a onClick={() => viewContract(record)}>{record.contractNo}</a>;
  });

  if(state.btnDisable){
    _this.voList.addButton(
        [
          {
            name: '新增',
            type: 'primary',
            onClick: add
          },
          {
            name: '修改',
            type: 'primary',
            onClick: update
          },
          {
            name: '删除',
            type: 'primary',
            onClick: del
          }
        ]
    );
  }

}

const viewContract = (record) => {
  _this.$flexTabs.open('合同详情', 'After/ContractLedger/ContractDetail', {
    contractApplyId: record.contractApplyId,
    contractStage: 1,
    contractId: record.contractId,
    supplierId: record.supplierId,
  });
}

const add = () => {
  _this.$openModal(<MaintainAdd param={{ ...props.param, maintainId: 'x',editType:'add' }} />, {
    defaultButton: true,
    title: '新增保全信息',
    width: '50%',
    onOk: (modal, component, btn) => {
      component
        .save()
        .then(() => {
          _this.voList.refresh();
          modal.close();
        })
        .catch((e) => {
          btn.setLoading(false);
        });
    },
    onCancel: (a, b) => {
    }
  });
}

const update = () => {
  const selectedRows = _this.voList.getSelectedRows();
  if (selectedRows.length === 1) {
    _this.$openModal(<MaintainAdd param={{ ...props.param, maintainId: selectedRows[0].maintainId,editType:'update' }} />, {
      defaultButton: true,
      title: '修改保全信息',
      width: '50%',
      onOk: (modal, component, btn) => {
        component
          .save()
          .then(() => {
            _this.voList.refresh();
            modal.close();
          })
          .catch((e) => {
            btn.setLoading(false);
          });
      },
      onCancel: (a, b) => {
      }
    });
  } else {
    _this.$Message.warn('请选中一条记录');
  }
}

const del = () => {
  const selectedRows = _this.voList.getSelectedRows();
  if (selectedRows.length > 0) {
    _this.$Modal.confirm({
      title: '删除提示',
      content: '是否确认删除',
      onOk: () => {
        _this.voList.deleteRows(selectedRows);
      },
      onCancel() {
      }
    })
  } else {
    _this.$Message.warn('请选中一条记录');
  }
}

const deletelist = () => {
  const selectedRows = _this.voList.getSelectedRows();
}

const tableRefresh = () => {
  _this.voList.refresh();
}

const addStage = () => {
  _this.$rest.post('/lawsuitcase/checkCaseStageSubmit', {
    "caseId": props.param.caseId
  }, null, 'after').then((res) => {
    if (res.data != null && res.data !== undefined) {
      if (!res.data.caseVerfied) {
        _this.$Message.warn("请先暂存或保存必填字段内容")
      } else {
        if (!res.data.stageVerfied) {
          _this.$Message.warn("当前案件" + res.data.stageName + "信息录入不完整或录入有误，请检查。")
        }else {
          addStageLawParam();
        }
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

const _render = () => {
  return <div>
    {state.btnDisable && <div class="case-toFixed">
      <Button onClick={addStage} type="primary" class="addStage">
        新增阶段
      </Button></div>}
    <div style={{marginTop:state.btnDisable?'60px':'0px'}}></div>
    <DataTable
      dataFormId="lawsuitcase-maintain"
      formReady={formReady}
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

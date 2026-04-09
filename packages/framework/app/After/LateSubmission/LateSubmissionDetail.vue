<!--逾期报送信息（逾期报送详情页面）-->
<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

import AddLateDetail from "./AddLateDetail.vue";
import PersonAmtList from "./PersonAmtList.vue";
import {h} from "vue";

let _this  = getCurrentInstance().proxy;

const props = defineProps(['param','readOnly']);

const state = reactive({ "submissionTaskId": props.param.submissionTaskId, "contractIds": props.param.contractIds });

const initData = reactive([]);

onMounted(() => {
  console.log("逾期报送详情·······")
  console.log(props.param)
  console.log("================>>>")
  console.log(props.param.record.firstLaunch)
})
onUnmounted(() => {
  // 处理在组件卸载时需要清理或取消的逻辑，执行清理工作、取消事件监听、取消异步请求等
  console.log("详情页卸载")
  _this.$flexTabs.refresh(props.param.preId)
});
const formReady = (voList) => {
  _this.voList = voList
  _this.voList.setColumnTemplate('extTaskStatus', (text, record, i) => {
    return (<a onClick={() => goExtTaskStatus(record)}>{text}</a>)
  })
  // 特殊核销金额不为0行高亮
  _this.voList.setColumnTemplate('specialAmt', (text, record, i) => {
    const val = text > 0 ? '是' : '否';
    return h("div", { class: val === '是' ? "highLightCell" : '', innerText: text });
  });
  // _this.voList.setColumnsEditMode(['subContent'])
  _this.voList.addButton(
    [
      {
        name: '新增',
        type: "primary",
        disabled:props.readOnly,
        onClick: add
      },
      {
        name: '删除',
        disabled:props.readOnly,
        onClick: del
      }
    ]
  )
  _this.voList.setColumnTemplate('personAmt', (text, record, i) => {
    return (<a onClick={() => openPersonAmtPage(text, record, i)}>{text}</a>)
  })
  _this.voList.addTemplate([
    <div style="margin-top:10px">
      <div style="color:red;font-size:12px">
        1、逾期报送流程通过后，若当期租金存在特殊核销金额，则实际报送逾期金额会减去特殊核销金额；若逾期租金减去特殊核销金额为0，则当期租金视为未逾期。
      </div>
      <div style="color:red;font-size:12px;margin-top:5px">
        2、若报送内容含“逾期租金”，则征信上报时，会报送该合同名下的逾期租金；若报送内容含“罚息”，则征信报送时会上报该合同名下的罚息。
      </div>

    </div>
  ]);
}
// 例外报送流程
const goExtTaskStatus = (record) => {
  getExtTaskId(record, () => {
    const url = 'Common/Workflow/TaskProcess/HistTaskPage'
    _this.$flexTabs.open("例外报送流程", url, { record, indexRefresh: _this.voList.refresh, preId: props.param.__id })
  })
}
const getExtTaskId = (record, callback) => {
  _this.voList.invoke('getExtTaskId', { ...record }).then((res) => {
    if (res) {
      record.taskId = res.taskId;
      callback && callback(record);
    }
  })
}
const openPersonAmtPage = (text, record, i) => {
  _this.$openModal(<PersonAmtList param={{capitalScheduleId:record.capitalScheduleId}} />, {
    defaultButton: true,
    title: '人工查账',
    width: '60%',
    onOk: (modal, component, btn) => {


      modal.close()  // 请求成功处理"
    },
    onCancel: (a, b) => {
    }
  });
}
const dataReady = (voList) => {
  _this.voList = voList
  _this.voList.addRows(initData)
  const row = _this.voList.getData();
  if(!props.readOnly){
    row.forEach(record => {
      if(record.subStatus!=='Subed'){
        _this.voList.setCellEdit(record.__key, 'subContent');
      }else{
      }
    })
  }
};

const add = () => {
  const submissionTaskId= props.param.submissionTaskId
  _this.$openModal(<AddLateDetail params={{ contractIds: props.param.contractIds }} />, {
    defaultButton: true,
    title: '新增逾期明细',
    width: '80%',
    onOk: (modal, component, btn) => {
      const selected = component.getSelected();
      console.log("选中的逾期明细数据：")
      if (!selected.length > 0) {
        _this.$Notify.error("至少选中一行数据");
        return
      }
      //获取所选合同下所有存在逾期租金或罚息的租金
      const contractIds = selected.map(i => i.contractId).join(",")
      _this.$rest.get(`/latesubmission/getAllLateData/${contractIds}`).then((res) => {
        // 发起校验逻辑
        const capitalScheduleIds = res.data.map(i => i.capitalScheduleId).join(",")
        _this.$rest.post('/latesubmission/checkLateAddRent', {
          capitalScheduleIds,
          "submissionTaskId": props.param.submissionTaskId
        }, null, 'after').then((value) => {
          const datas = res.data;
          if (value.code === "00009999") {
            // 校验不通过
            _this.$Notify.error(value.msg);
          } else {
            _this.$rest.post('/latesubmission/lateSaveData', {
              "data": {
                submissionTaskId,
                datas
              }
            }, null, 'after').then(() => {
              _this.$Message.success("操作成功");
              modal.close()  // 请求成功处理"
              _this.voList.refresh()
            }).catch(e => {
              _this.$Notify.error(e.message);
            });
          }
        }).catch(e => {
          _this.$Notify.error(e.message);
        });
      })
    },
    onCancel: (a, b) => {
    }
  });

}
const setEditRow = (record) => {
  _this.voList.setCellEdit(record.__key, 'subContent');
}
const del = () => {
  const selectedContractNos = _this.voList.getSelectedRows().map(i=>i.contractNo)
  let selectedRows = _this.voList.getData().filter(i=>selectedContractNos.includes(i.contractNo))
  if (!selectedRows.length > 0) {
    _this.$Notify.error("请先勾选数据再进行操作！");
    return
  }
  _this.$Modal.confirm({
    title: '确认',
    content: '是否确认删除?',
    onOk: () => {
      _this.voList.deleteRows(selectedRows)
    },
    onCancel: () => {
    }
  })
}
const validate = (cb) => {
  return _this.voList.validate('latesubmission-lateSubDetail', _this.voList.getData(), cb)
}

const handleColunmChange = (data, col) => {
  // 同一个合同设置同样的提交内容
  const datas = _this.voList.getData()
  datas.forEach((item) => {
    if (item.contractNo === data.contractNo) {
      const __key = item.__key
      item.subContent = data.subContent
      _this.voList.setDataRow(item, __key)
    }
  })
}
const refresh = () =>{
  return _this.voList.refresh()
}
const getData = () => {
  return _this.voList.getData()
}
const getSubmissionTaskId = () => {
  return props.param.submissionTaskId;
}
const getContractIds = () => {
  return props.param.contractIds
}
const select = (record)=>{
    if(_this.voList.getSelectedRows().filter(i=>i.contractNo === record.contractNo).length > 0){
      nextTick(()=>{
        _this.voList.setSelectedRows(_this.voList.getSelectedRows().filter(i=>i.contractNo !== record.contractNo))

      })
    }else{
      nextTick(()=>{
        _this.voList.setSelectedRows(_this.voList.getSelectedRows().concat(_this.voList.getData().filter(i=>i.contractNo === record.contractNo)))

      })
    }
}

const _render = () => {
  return (
    <div>
      <Fieldset legend="逾期报送信息">
        <DataTable
          dataFormId="latesubmission-lateSubDetail"
          formReady={formReady}
          dataReady={dataReady}
          showPagination={false}
          pageSize={0}
          rowOnClick={select}
          selectionType="multiple"
          params={{ submissionTaskId: state.submissionTaskId }}
          onChange={handleColunmChange}
          contextPath={'after'}
        />
      </Fieldset>
    </div>

  )
}
defineExpose({
  // 暴露方法供父组件调用
  validate,
  getData,
  getSubmissionTaskId,
  getContractIds,
  refresh
})
</script>
<style lang='less' scoped>
::v-deep .ro-data-table-btn-container {
  width: 100%;
  min-width: 138px;
  display: inline-block;
  align-items: center;
  flex-wrap: wrap;
}
</style>

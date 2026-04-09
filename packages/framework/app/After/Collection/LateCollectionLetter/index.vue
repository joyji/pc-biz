<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>
import Log from "./Log.vue";
import Forbid from "./Forbid.vue";
import Restore from "./Restore.vue";
import { Message } from "@amix/components";
import ManualSendInfo from "../../NoticeManagemen/Letter/ManualSendInfo.vue";

const _this = getCurrentInstance().proxy;

const props = defineProps({});
const state = reactive({ loading: false })
const formReady = (voList) => {
  _this.voList = voList
  _this.voList.setColumnTemplate('op', (text, record, i) => {
    return (<a onClick={() => downLoad(text, record, i)}>下载</a>)
  })
  _this.voList.addButton(
    [
      {
        name: '生成逾期催收函',
        type: "primary",
        selectBind: true,
        permissionCode: 'B229',
        onClick: gen,
      },
      {
        name: '删除逾期催收函',
        permissionCode: 'B230',
        selectBind: true,
        type: "primary",
        onClick: del,
      },

      {
        name: '禁止生成逾期催收函',
        selectBind: true,
        permissionCode: 'B232',
        type: "primary",
        onClick: forbid,
      },
      {
        name: '恢复生成逾期催收函',
        selectBind: true,
        permissionCode: 'B233',
        type: "primary",
        onClick: restore
      },
      {
        name: '下载',
        permissionCode: 'B231',
        onClick: batchDownLoad
      },
      {
        name: '查看操作记录',
        permissionCode: 'B234',
        selectBind: true,
        onClick: log,
      }
    ]
  )
  _this.voList.setColFixed(['repaymentCustName','contractNo','bizType','seqNo'],'left')

}

const dataReady = (voList) => {
};

// 生成逾期催收函
const gen = () => {
  const selecteds = _this.voList.getSelectedRows();
  if (selecteds.length === 1) {
    const unfitDatas = selecteds.filter(item => item.genStatus === 'SentElec' || item.genStatus === 'NotSentPaper' || item.genStatus === 'SentPaper')
    if (unfitDatas.length > 0) {
      _this.$Message.error('已发送电子催收函/已生成纸质催收函寄送任务/已寄送纸质催收函，不可重复生成！可删除原函件后重新生成逾期催收函!')
      return
    }
    state.loading = true
    _this.voList.invoke('gen', {
      capitalScheduleId: selecteds[0].capitalScheduleId
    }).then((value) => {
      _this.$Message.success('生成逾期催收函成功!')
      tableRefresh();
      state.loading = false
      // 弹出手工发送电子函件接口
      const basicInfoIdList = [];
      basicInfoIdList.push(value.data)
      const modal = _this.$openModal(<ManualSendInfo basicInfoIdList={basicInfoIdList} reSend={false} />, {
        title: "手工发送",
        width: "88%",
        defaultButton: true,
        onOk: (modal, component, button) => {
          component.sendMsg((error) => {
            if (error) {
              _this.$Message.error(error.message);
              button.setLoading(false);
            } else {
              _this.$Message.success('操作成功');
              modal.close();
              _this.voList.refresh();
            }
          });
        },
        onCancel: (a, b) => { },
      });
    }).catch(e => {
      state.loading = false
      _this.$Modal.error({
        title: '操作发生错误',
        content: e.message
      });

    })
  } else {
    _this.$Message.error('请选择一行数据!')
  }
}
// 删除逾期催收函
const del = () => {
  const selecteds = _this.voList.getSelectedRows();
  if (selecteds.length > 0) {
    const ids = selecteds.map(item => { return item.lateCollectionLetterId })
    const notGenDatas = selecteds.filter(item => item.genStatus === 'NotGen')
    if (notGenDatas.length > 0) {
      _this.$Notify.error('催收函未生成!')
    } else {
      const needTips = selecteds.filter(item => item.genStatus !== 'Gen')
      if (needTips.length > 0) {
        _this.$Modal.confirm({
          title: '操作确认',
          content: '所选数据已发送逾期催收函，确认删除？',
          onOk: () => {
            _this.voList.invoke('del', {
              ids: ids
            }).then((value) => {
              _this.$Notify.success('删除逾期催收函成功!')
              _this.voList.refresh();
            }).catch(e => {
              _this.$Modal.error({
                title: '操作发生错误',
                content: e.message
              });
            })
          },
          onCancel: () => {
          }
        })
      } else {
        _this.$Modal.confirm({
          title: '操作确认',
          content: '确认删除选中数据吗？',
          onOk: () => {
            _this.voList.invoke('del', {
              ids: ids
            }).then((value) => {
              _this.$Notify.success('删除逾期催收函成功!')
              _this.voList.refresh();
            }).catch(e => {
              _this.$Modal.error({
                title: '操作发生错误',
                content: e.message
              });
            })
          },
          onCancel: () => {
          }
        })
      }
    }
  } else {
    _this.$Notify.error('请选择要操作的数据!')
  }
}
// 操作记录
const log = () => {
  const selecteds = _this.voList.getSelectedRows();
  if (selecteds.length === 1) {
    _this.$openModal(<Log param={{ capitalScheduleId: selecteds[0].capitalScheduleId }} />, {
      defaultButton: true,
      title: '查看操作明细',
      width: '50%',
      onOk: (modal, component, btn) => {
        modal.close()  // 请求成功处理"
      },
      onCancel: (a, b) => {
      }
    });
  } else {
    _this.$Notify.error('选择一行数据!')
  }

}

// 禁止生成逾期催收函
const forbid = () => {
  const selecteds = _this.voList.getSelectedRows();
  if (selecteds.length > 1) {
    _this.$Message.error('只能操作一行数据!')
    return;
  }
  _this.$openModal(<Forbid param={{
    capitalScheduleId: selecteds[0].capitalScheduleId
  }} />, {
    defaultButton: true,
    title: '禁止生成逾期催收函',
    width: '80%',
    onOk: (modal, component, btn) => {
      if (!component.checkData()) {
        return;
      }
      const data = component.getData();
      if (data.scope == null) {
        _this.$Message.error('请选择范围!')
        return;
      }
      _this.voList.invoke('forbid', {
        capitalScheduleId: selecteds[0].capitalScheduleId,
        contractId: data.contractId,
        scope: data.scope,
        description: data.description
      }).then((value) => {
        _this.$Message.success('禁止生成逾期催收函成功!')
        tableRefresh()
      }).catch(e => {
        _this.$Modal.error({
          title: '操作发生错误',
          content: e.message
        });
      })
      modal.close()  // 请求成功处理"
    },
    onCancel: (a, b) => {
    }
  });
}

// 恢复生成逾期催收函
const restore = () => {
  const selecteds = _this.voList.getSelectedRows();
  if (selecteds.length > 1) {
    _this.$Message.error('只能操作一行数据!')
    return;
  }
  _this.$openModal(<Restore param={{
    capitalScheduleId: selecteds[0].capitalScheduleId
  }} />, {
    defaultButton: true,
    title: '恢复生成逾期催收函',
    width: '80%',
    onOk: (modal, component, btn) => {
      const data = component.getData();
      if (data.scope == null) {
        _this.$Message.error('当前合同或租金期次未禁止生成逾期催收函!')
        return;
      }
      _this.voList.invoke('restore', {
        capitalScheduleId: selecteds[0].capitalScheduleId,
        contractId: data.contractId,
        scope: data.scope,
        description: data.description
      }).then((value) => {
        _this.$Message.success('恢复生成逾期催收函成功!')
        tableRefresh()
      }).catch(e => {
        _this.$Modal.error({
          title: '操作发生错误',
          content: e.message
        });
      })
      modal.close()  // 请求成功处理"
    },
    onCancel: (a, b) => {
    }
  });
}

// 下载
const batchDownLoad = () => {
  const selecteds = _this.voList.getSelectedRows();
  if (selecteds.length === 0) {
    _this.$Message.error('请选择需要下载的数据!')
    return
  }
  const unfit = selecteds.filter(item => item.genStatus === 'NotGen');
  if (unfit.length > 0) {
    _this.$Message.error('未生成催收函的无法下载!')
    return;
  }

  let dataIdList = [];
  let fileIdList = [];
  selecteds.forEach(item => {
    dataIdList.push(item.lateCollectionLetterId);
    fileIdList.push({
      fileId: item.fileId,
      fileName: item.fileName
    });
  });
  _this.$rest.download('/latecollectionletter/download', 'post', JSON.stringify({ fileList: fileIdList, zipFileName: '逾期催收函.zip', dataIdList: dataIdList }), null, 'postJson', 'after');
}

const tableRefresh = () => {
  _this.voList.refresh()
}

const _render = () => {
  return (
    <a-spin spinning={state.loading} tip="操作中····">
      <DataTable
        dataFormId="latecollectionletter-list"
        formReady={formReady}
        dataReady={dataReady}
        contextPath="after"
        autoScroll={true}
        pageSize={20}
        selectionType="multiple"
        params={{}}
      />
    </a-spin>

  )
}
</script>

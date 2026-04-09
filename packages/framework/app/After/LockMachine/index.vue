<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
import { Upload, Message } from '@amix/components';
import SendPointConfigInfo from './SendPointConfigInfo';
import LockMachineOperateList from './LockMachineOperateList';

const props = defineProps([]);

const _this = getCurrentInstance().proxy;
const formReady = async (volist) => {
  _this.volist = volist;
  _this.volist.addButton([
    {
      selectBind: true,
      name: '发送锁机码',
      type: "primary",
      permissionCode: 'B455',
      onClick: viewSendDetail,
    },
    {
      name: '恢复生效',
      type: "primary",
      permissionCode: 'B460',
      onClick: effectData,
    },
    {
      name: '发送时点配置',
      type: "primary",
      permissionCode: 'B461',
      onClick: handleConfigSendPoint,
    },
    {
      selectBind: true,
      name: '作废',
      permissionCode: 'B456',
      onClick: abolishData,
    },
  ]);

  _this.volist.addTemplate([
    <Upload
      action={`/lockMachine/importLockCode`}
      onChange={onChangeUploadFile}
      permissionCode={'B457'}
      customDocumentSuffix={['.xls', '.xlsx']}
      name={"导入"}
    />
  ]);

  _this.volist.addButton([
    {
      name: '导出',
      type: "secondary",
      permissionCode: 'B458',
      onClick: exportData,
    },
    {
      name: '下载模板',
      type: "secondary",
      permissionCode: 'B459',
      onClick: downTemplate,
    },
    {
      name: '查看明细',
      type: "secondary",
      selectBind: true,
      permissionCode: 'B535',
      onClick: viewDetail,
    },
    {
      name: '查看操作记录',
      selectBind: true,
      type: "secondary",
      // permissionCode: 'B536', 有菜单权限都可看
      onClick: handleViewOperate,
    },
  ]);

  _this.volist.setColumnTemplate('lockCode', (text) => {
    return <div style={{ display: 'flex', flexWrap: 'wrap', width: '540px', height: 'auto', maxHeight: '125px', overflowY: "auto", overflowX: 'hidden' }} className=''>{text.split('；').map(item => <div style={{ height: '25px', maxHeight: '25px' }} className={item.indexOf('已发送') > -1 ? 'sendText' : ''}>{item}</div>)}</div>
  })
  
  _this.volist.setColumnTemplate('fullPayCode', (text) => {
    return <div style={{ display: 'flex', flexWrap: 'wrap', width: '540px', height: 'auto', maxHeight: '125px', overflowY: "auto", overflowX: 'hidden' }} className=''>{text.split('；').map(item => <div style={{ height: '25px', maxHeight: '25px' }} className={item.indexOf('已发送') > -1 ? 'sendText' : ''}>{item}</div>)}</div>
  })

  _this.volist.setColumnTemplate("remark", (text, record, i) => {
    if (text) {
      return (<div>{text.split(';').map(item => <div>{item}</div>)}</div>)
    } else {
      return (<div></div>)
    }
  })

  _this.volist.setColFixed(['payerName', 'contractNo','contractStatus'], "left");
};

// 下载模板
const downTemplate = () => {
  _this.$rest.download('/lockMachine/downloadTemplate', 'get', {}, undefined, 'default', 'after')
}

// 导入锁机码
const onChangeUploadFile = (fileStatus, data) => {
  if (fileStatus === 'done') {
    Message.info('上传成功')
    tableRefresh();
  } else if (fileStatus === 'error') {
    Message.error(data.error.message);
  }
}

// 查看操作记录
const handleViewOperate = () => {
  const row = _this.volist.getSelectedRow();
  _this.$openModal(<LockMachineOperateList basicInfoId={row.id} />, {
    title: '查看操作记录',
    width: '88%',
    defaultButton: true,
    onOk(modal, component, button) {
      modal.close();
    },
    onCancel(a, b) {
    }
  })
}

// 作废数据
const abolishData = () => {
  const selectedRow = _this.volist.getSelectedRow();
  if (selectedRow.dataStatus !== '1') {
    _this.$Message.error("当前数据状态是已作废状态，无需[作废]");
    return;
  }
  _this.$rest.post(`/lockMachine/checkDataBeforeAbolish/${selectedRow.id}`, {}, null, 'after').then((result) => {
    if (!result) {
      _this.$Modal.confirm({
        title: '确认作废?',
        content: '请确认是否作废?',
        onOk: () => {
          _this.$rest.post(`/lockMachine/changeStatus/${selectedRow.id}/${'0'}`, {}, null, 'after')
            .then((res) => {
              if (res.code === '00000000') {
                _this.$Message.success("作废成功");
                tableRefresh();
              } else {
                _this.$Message.error("作废失败")
              }
            }).catch((res) => {
              _this.$Message.error(res.message)
            })
        }
      })/* empty */
    } else {
      _this.$Message.error("锁机码已发送，不支持直接作废！请先更改锁机码发送状态（查看明细—>发送状态）。");
    }
  }).catch((res) => {
    _this.$Message.error(res.message)
  })

}

// 恢复数据
const effectData = () => {
  const selectedRow = _this.volist.getSelectedRow();
  if (selectedRow.dataStatus !== '0') {
    _this.$Message.info("请选择已作废数据!");
    return;
  }
  _this.$rest.post(`/lockMachine/checkDataReinstatement/${selectedRow.contractNo}`, {}, null, 'after').then((result) => {
    if (!result) {
      _this.$Modal.confirm({
        title: '确认恢复',
        content: '请确认是否恢复生效?',
        onOk: () => {
          _this.$rest.post(`/lockMachine/changeStatus/${selectedRow.id}/${'1'}`, {}, null, 'after')
            .then((res) => {
              if (res !== null) {
                _this.$Message.success("恢复生效成功");
                tableRefresh();
              } else {
                _this.$Message.error("恢复生效失败")
              }
            }).catch((res) => {
              _this.$Message.error(res.message)
            })
        }
      })/* empty */
    } else {
      _this.$Message.info("已有相同数据，请检查！");
    }
  }).catch((res) => {
    _this.$Message.error(res.message)
  })
}

// 导出excel
const exportData = () => {
  const params = getCondition();
  _this.$rest.download('/lockMachine/exportLockCode', 'post', {
    mapDataString: JSON.stringify(params)
  }, undefined, 'default', 'after');
}


// 获取查询条件
const getCondition = () => {
  const params = {};
  const searchValues = _this.volist.getSearchValues();
  if (searchValues.type === 'ad') {
    const values = searchValues.values
    if (values.payerName !== undefined) {
      params.payerName = values.payerName.value
    }
    if (values.contractNo !== undefined) {
      params.contractNo = values.contractNo.value
    }
    if (values.lockCodeValue !== undefined) {
      params.lockCodeValue = values.lockCodeValue.value
    }
    if (values.contractStatus !== undefined) {
      params.contractStatus = values.contractStatus.value
    }
    if (values.createdTime !== undefined) {
      params.start = values.createdTime.value[0]
      params.end = values.createdTime.value[1]
    }
    if (values.sendTimePoint !== undefined) {
      params.sendTimePoint = values.sendTimePoint.value;
    }
  } else if (searchValues.type === 'quick') {
    const values = searchValues.values
    if (values !== null && values !== '') {
      params.keyword = values
    }
  }
  return params;
}

// 查看明细
const viewDetail = () => {
  const row = _this.volist.getSelectedRow();
  _this.$flexTabs.open(`${"查看明细"}`, 'After/LockMachine/LockMachineDetail', {
    id: row.id,
  })
}

// 发送时点配置
const handleConfigSendPoint = () => {
  _this.$openModal(<SendPointConfigInfo />, {
    contractDocSignatoryId: '',
    title: '发送时点配置',
    width: '30%',
    defaultButton: true,
    onOk(modal, component, button) {
      component.saveData().then((res) => {
        modal.close();
      });
    },
    onCancel(a, b) {
    }
  })
}

// 查看发送明细
const viewSendDetail = () => {
  const selectedRow = _this.volist.getSelectedRow();
  if (selectedRow.dataStatus === '0') {
    return _this.$Message.info("已作废无法发送锁机码");
  }
  _this.$flexTabs.open(`${"发送锁机码"}`, 'After/LockMachine/LockMachineSendDetail', {
    record: selectedRow,
    tableRefresh: tableRefresh
  })
}

const tableRefresh = () => {
  _this.volist.refresh();
};

const render = () => {
  return (
    <div>
      <DataTable dataFormId="lockmachine-LockMachineBasicList"
        formReady={formReady}
        contextPath="after"
        params={{}}
        pageSize={20}
        autoScroll={true}
      />
    </div>
  );
};
</script>
<style lang="less">
.sendText {
  color: #1890ff;
}
</style>
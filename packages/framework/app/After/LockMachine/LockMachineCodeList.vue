<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
import LockMachineCodeInfo from './LockMachineCodeInfo';

const props = defineProps(['param']);

const _this = getCurrentInstance().proxy;

const formReady = async (volist) => {
  _this.volist = volist;

  _this.volist.addButton([
    {
      name: '新增',
      type: "primary",
      onClick: addCode,
    },
    {
      name: '修改',
      type: "primary",
      selectBind: true,
      onClick: editCode,
    },
    {
      name: '删除',
      type: "primary",
      onClick: deleteCode,
    },
  ]);
};

// 修改发送状态
const changeStatus = (record) => {
  _this.$Modal.confirm({
    title: '温馨提示',
    content: '确认变更发送状态？',
    onOk: () => {
      _this.$rest.post('/lockMachine/updateLockCodeStatus/' + record.id, {}, null, 'after').then((res) => {
        if (res.data === 1) {
          _this.$Message.info("修改成功")
          tableRefresh()
        } else {
          _this.$Message.info("修改失败")
        }
      })
    },
    okText: langData.base.src.components.ok,
    cancelText: langData.base.src.components.cancel
  })
};

const dataReady = async () => {
  const row = _this.volist.getData();
  _this.volist.setColumnTemplate("sendStatus", (text, record, i) => {
    if (record.lockCodeType === '3') {
      return (<div></div>)
    }
    return (
      <div>
        <a onClick={() => changeStatus(record)}>{text}</a>
      </div>
    )
  })
  _this.volist.setColumnTemplate("sendResult", (text, record, i) => {
    if (text) {
      return (<div>{text.split(';').map(item => <div style="height:25px;">{item}</div>)}</div>)
    } else {
      return (<div></div>)
    }
  })
  _this.volist.setColumnTemplate("receiverName", (text, record, i) => {
    if (text) {
      return (<div>{text.split(';').map(item => <div style="height:25px;">{item}</div>)}</div>)
    } else {
      return (<div></div>)
    }
  })
  _this.volist.setColumnTemplate("phone", (text, record, i) => {
    if (text) {
      return (<div>{text.split(';').map(item => <div style="height:25px;">{item}</div>)}</div>)
    } else {
      return (<div></div>)
    }
  })
  _this.volist.setColumnTemplate("email", (text, record, i) => {
    if (text) {
      return (<div>{text.split(';').map(item => <div style="height:25px;">{item}</div>)}</div>)
    } else {
      return (<div></div>)
    }
  })


  // 操作
  _this.volist.setColumnTemplate('operation', (text, record, i) => {
    // if (record.sendStatus === '0') {
    //   _this.volist.setCellEdit(record.__key, 'lockCodeType');
    //   _this.volist.setCellEdit(record.__key, 'lockCode');
    //   _this.volist.setCellEdit(record.__key, 'sendSeq');
    // }
    // 类型=授权码 发送状态=未发送
    if (record.sendStatus === '0' && record.lockCodeType === '1') {
      return <div>
        <Button
          tableBtn
          type='link'
          icon={'gy-pull-up'}
          onClick={() => moveRow(record, 'up')}
        />
        <Button
          tableBtn
          type='link'
          icon={'gy-drop-down'}
          onClick={() => moveRow(record, 'down')}
        />
      </div>;
    } else {
      return <div></div>
    }
  });
};

const saveTableData = (preItem, afterItem) => {
  const dataArr = [preItem, afterItem]
  _this.$rest.post('/lockMachine/updateLockCodeSendSeq', dataArr, null, 'after').then(res => {
    if (res) tableRefresh();
  }).catch(err => {
    _this.$Message.error(err.message)
  });

};

// 新增锁机码
const addCode = () => {
  _this.$openModal(<LockMachineCodeInfo basicInfoId={props.param.id} />, {
    title: '新增锁机码',
    width: '30%',
    defaultButton: true,
    onOk(modal, component, button) {
      component.saveData().then((res) => {
        modal.close();
        tableRefresh();
      });
    },
    onCancel(a, b) {
    }
  })
};

// 修改锁机码
const editCode = () => {
  const row = _this.volist.getSelectedRow();
  if (row.sendStatus === '1') {
    _this.$Message.error("已发送的锁机码不支持修改。");
    return;
  }
  _this.$openModal(<LockMachineCodeInfo id={row.id} basicInfoId={props.param.id} />, {
    title: '修改锁机码',
    width: '30%',
    defaultButton: true,
    onOk(modal, component, button) {
      component.saveData().then((res) => {
        modal.close();
        tableRefresh();
      });
    },
    onCancel(a, b) {
    }
  })
}

// const setEditRow = (record) => {
//   _this.volist.setCellEdit(record.__key, 'lockCodeType');
//   _this.volist.setCellEdit(record.__key, 'lockCode');
//   _this.volist.setCellEdit(record.__key, 'sendStatus');
// }

const deleteCode = () => {
  const row = _this.volist.getSelectedRow();
  if (row.sendStatus === '1') {
    _this.$Message.error("已发送数据不支持删除！请先变更发送状态。");
    return;
  }
  _this.$Modal.confirm({
    title: "提示",
    content: "确认删除吗",
    onOk: () => {
      if (row.id === null) {
        _this.volist.removeRow(row).then((res) => {
          if (!res) {
            _this.$Message.error("删除失败");
          }
        });
      } else {
        _this.volist.deleteRow(row).then((res) => {
          if (!res) {
            _this.$Message.error("删除失败");
          }
        });
      }
    },
  });
};

const moveRow = (row, index) => {
  // 可向上移动标识
  let upFlag = true;
  // 可向下移动标识
  let downFlag = true;
  const dataSource = _this.volist.getData();
  for (let i = 0; i < dataSource.length; i++) {
    if (dataSource[i].id === row.id) {
      if (i === 0 || (i !== 0 && (dataSource[i - 1].sendStatus === '1' || dataSource[i - 1].lockCodeType !== '1'))) {
        upFlag = false;
      } else {
        if (index === 'up') {
          _this.volist.setCellData(row.__key, "sendSeq", Number(dataSource[i].sendSeq) - 1);
          _this.volist.setCellData(dataSource[i - 1].__key, "sendSeq", Number(dataSource[i - 1].sendSeq) + 1);
          saveTableData(row, dataSource[i - 1]);
        }
      }
      if (i === dataSource.length - 1 || (i !== dataSource.length - 1 && (dataSource[i + 1].sendStatus === '1' || dataSource[i + 1].lockCodeType !== '1'))) {
        downFlag = false;
      } else {
        if (index === 'down') {
          _this.volist.setCellData(row.__key, "sendSeq", Number(dataSource[i].sendSeq) + 1);
          _this.volist.setCellData(dataSource[i + 1].__key, "sendSeq", Number(dataSource[i + 1].sendSeq) - 1);
          saveTableData(dataSource[i + 1], row);
        }
      }
      break;
    }
  }
  if ((index === 'up' && !upFlag) || (index === 'down' && !downFlag)) {
    return;
  }
  _this.volist.moveRow(row.__key, index);
}

const tableRefresh = () => {
  _this.volist.refresh();
};
const render = () => {
  return (
    <div>
      <DataTable dataFormId="lockmachine-LockMachineCodeList"
        formReady={formReady}
        dataReady={dataReady}
        contextPath="after"
        params={{ id: props.param.id }}
        pageSize={0}
      />
    </div>
  );
};
</script>
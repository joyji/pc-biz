<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
const props = defineProps(['param']);

const _this = getCurrentInstance().proxy;

// 待选择 列表
const formReadyUnSelect = (voList) => {
  _this.unSelectedVolist = voList;
  _this.unSelectedVolist.addButton([{
    name: '选择锁机码',
    type: "primary",
    onClick: selectMashine
  }])
}

const dataReadyUnSelect = (voList) => {
  _this.unSelectedVolist = voList;
  _this.unSelectedVolist.setColumnTemplate("sendStatus", (text, record, i) => {
    return (
      <div>
        <a className='btnText' onClick={(event) => {
          event.stopPropagation()
          const selectedData = _this.unSelectedVolist.getSelectedRows()
          const selectIds = selectedData.map(item => item.id)
          if (selectIds.indexOf(record.id) > -1) {
            _this.$Message.warn("请先取消勾选！")
          } else {
            changeStatus(record)
          }
        }}>{text}</a>
      </div>
    )
  })
}


// 修改发送状态
const changeStatus = (record) => {
  _this.$Modal.confirm({
    title: '温馨提示',
    content: '确认变更发送状态？',
    onOk: () => {
      _this.$rest.post('/lockMachine/updateLockCodeStatus/' + record.id, {}, null, 'after').then((res) => {
        if (res.data === 1) {
          _this.$Message.info("修改成功")
          _this.unSelectedVolist.refresh();
        } else {
          _this.$Message.info("修改失败")
        }
      })
    },
    okText: langData.base.src.components.ok,
    cancelText: langData.base.src.components.cancel
  })
};

// 已选择 列表
const formReadySelected = (voList) => {
  _this.selectedVolist = voList;
  _this.selectedVolist.addButton([{
    name: '取消选择锁机码',
    type: "primary",
    onClick: unSelectMashine
  }])
}

const dataReadySelected = (voList) => {
  _this.selectedVolist = voList;
}

// 待选择点击事件
const selectMashine = () => {
  const unselectedData = _this.unSelectedVolist.getSelectedRows()
  const selectedData = _this.selectedVolist.getData()
  const selectIds = selectedData.map(item => item.id)
  if (unselectedData.length === 0) {
    _this.$Message.warn('请至少选择一条')
  } else {
    const index = unselectedData.findIndex(item => item.sendStatus === '1')
    if (index > -1) {
      _this.$Message.warn('不可选择已发送状态的数据，请重新选择');
    } else {
      let isRepeat = false
      if (selectedData.length > 0) {
        unselectedData.forEach(item => {
          if (selectIds.indexOf(item.id) !== -1) {
            isRepeat = true;
          }
        })
      }
      if (isRepeat) {
        _this.$Message.warn('不可重复选择，请重新选择')
      } else {
        const newSelectedData = selectedData.concat(unselectedData)
        _this.selectedVolist.setData(newSelectedData);
      }
    }
  }
}

// 取消选择点击事件
const unSelectMashine = () => {
  const allData = _this.selectedVolist.getData()
  const selectedData = _this.selectedVolist.getSelectedRows()
  const newData = allData.filter(item => !selectedData.includes(item))
  if (selectedData.length === 0) {
    _this.$Message.warn('请至少选择一条')
  } else {
    _this.selectedVolist.removeData();
    _this.selectedVolist.setData(newData);
  }
}

const select = (key, rows) => {
  _this.selectedVolist.setData(rows);
};

const getCodes = () => {
  const rows = _this.selectedVolist.getData();
  return rows;
}

const tableRefresh = () => {
  _this.volist.refresh();
};
const render = () => {
  return (
    <div className="select-box">
      <div className="select-item select-leftItem">
        <Fieldset legend="待选择">
          <DataTable
            dataFormId="lockmachine-LockMachineCodeToSelectList"
            formReady={formReadyUnSelect}
            dataReady={dataReadyUnSelect}
            contextPath="after"
            noCard={true}
            selectionType={'multiple'}
            crossPageSelect={true}// 支持跨页多选
            majorKey={'id'}
            params={{ id: props.param.id }}
            canSelect={true}
          />
        </Fieldset>
      </div>
      <div className="select-item">
        <Fieldset legend="已选择">
          <DataTable
            dataFormId="lockmachine-LockMachineCodeSelectedList"
            formReady={formReadySelected}
            dataReady={dataReadySelected}
            contextPath="after"
            hideAdBtn={true}
            hideQuickSearch={true}
            noCard={true}
            params={{}}
            selectionType={'multiple'}
            crossPageSelect={true}// 支持跨页多选
            canSelect={true}
          />
        </Fieldset>
      </div>
    </div>
  );
};
defineExpose({
  getCodes
});
</script>
<style lang="less">
.btnText {
  color: #1890ff;
}
</style>
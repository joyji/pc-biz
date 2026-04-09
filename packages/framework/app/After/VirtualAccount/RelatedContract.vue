<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
const _this = getCurrentInstance().proxy;

const props = defineProps(['param', 'refresh']);

const state = reactive({
  id: props.param.id ? props.param.id : '',
  selectedRows: {
    type: 2,
    virtualAccountContractRelationList: []
  },
  unSelectedRows: {
    type: 1,
    virtualAccountContractRelationList: []
  },
});

const formReadyUnselect = async (volist) => {
  _this.volistUnselect = volist;
  _this.volistUnselect.addButton([{
    name: '移入',
    type: 'primary',
    onClick: unSelectRow
  }]);
}

const formReadySelect = async (volist) => {
  _this.volistSelect = volist;
  _this.volistSelect.addButton([{
    name: '移出',
    type: 'primary',
    onClick: selectRow
  }]);
}

// 确认关联
const save = () => {
  const d = _this.volistSelect.getData();
    const virtualAccountNumbers = []
    d.forEach(item => {
      if (item.virtualAccountNumber) virtualAccountNumbers.push(item.contractNo);
    });
    if (virtualAccountNumbers.length) {
      _this.$Modal.confirm({
        title: '确认关联',
        content: '合同:' + virtualAccountNumbers.join() + '已绑定虚拟账户，确认后，将断开与原虚拟账号的关联关系？',
        onOk: () => {
          saveAjax();
        },
        onCancel: () => {
          _this.volistUnselect.clearSelectRows();
        }
      });
    } else {
      _this.$Modal.confirm({
        title: '提示',
        content: '确认关联吗？',
        onOk: () => {
          saveAjax();
        },
      });
    }
}

// 确认关联 接口
const saveAjax = () => {
  _this.volistSelect.getAllData().then((d) => {
    _this.volistSelect.invoke('bindContract', {'bindList':d.dataList}).then(date => {
      if (date) {
        _this.$Notify.success('关联合同成功！');
        props.refresh();
        tabsClose();
      }
    }).catch(error => {
      _this.$Modal.info({
        content: error.message
      });
    });
  });
}

// 取消
const cancle = () => {
  tabsClose();
}

// 关闭标签页
const tabsClose = () => {
  _this.$flexTabs && _this.$flexTabs.close(props.param.__id);
}

// 合同信息（待选） 选中列
const unSelectRow = () => {
  const rows = _this.volistUnselect.getAllSelectedRows();
  if (rows.length) {
    const virtualAccountNumbers = [];
    state.unSelectedRows.virtualAccountContractRelationList = [];
    rows.forEach(item => {
      const r = {};
      r.virtualAccountId = item.id || props.param.id;
      r.contractId = item.contractId;
      r.contractStage = item.contractStage;
      if (item.virtualAccountNumber) virtualAccountNumbers.push(item.contractNo)
      state.unSelectedRows.virtualAccountContractRelationList.push(r);
    });
    if (virtualAccountNumbers.length) {
      // _this.$Modal.confirm({
      //   title: '确认',
      //   content: '合同:' + virtualAccountNumbers.join() + '已绑定其他虚拟账户，确认后，将断开合同与原虚拟账号的关联？',
      //   onOk: () => {
          selectRowAjax(state.unSelectedRows);
      //   },
      //   onCancel: () => {
      //     _this.volistUnselect.clearSelectRows();
      //   }
      // })
    } else {
      selectRowAjax(state.unSelectedRows);
    }
  } else {
    _this.$message.warn('请至少选择一条！')
  }
}

// 合同信息（已选） 选中列
const selectRow = () => {
  const rows = _this.volistSelect.getAllSelectedRows();
  if (rows.length) {
    state.selectedRows.virtualAccountContractRelationList = [];
    rows.forEach(item => {
      const r = {};
      r.virtualAccountId = item.id;
      r.contractId = item.contractId;
      r.contractStage = item.contractStage;
      state.selectedRows.virtualAccountContractRelationList.push(r);
    });
    selectRowAjax(state.selectedRows);
  } else {
    _this.$message.warn('请至少选择一条！')
  }
}

// 合同信息 选中或移除接口
const selectRowAjax = (d) => {
  _this.$rest.post('/virtualAccount/contractSelectOrRemove', d, null, 'after').then(res => {
    console.log(res, 'res');
    _this.volistUnselect.refresh();
    _this.volistSelect.refresh();
  }).catch(errr => {
    _this.$Notify.error(errr);
  });
}

const render = () => {
  return (
    <div class="relatedContract">
      <TopFixed button={ 
          <>
            <Button onClick={save} type="success" icon="Icon-Table-Details-Nomal" size="default">确认关联</Button>
            <Button size="default" onClick={cancle} style={{ marginLeft: "10px" }}>取消</Button>
          </>
        }>
        <Fieldset legend="基本信息">
          <DetailInfo
            dataFormId="virtualaccount-RelatedContractBaseInfo"
            contextPath="after"
            params={{id: state.id}}
          />
        </Fieldset>
        <Fieldset legend="合同信息（待选）">
          <DataTable 
            dataFormId="virtualaccount-RelatedContractUnSelectedList"
            formReady={formReadyUnselect}
            contextPath="after"
            majorKey={'contractId'}
            params={{id: state.id}}
            selectionType="multiple"
          />
        </Fieldset>
        <Fieldset legend="合同信息（已选）">
          <DataTable 
            dataFormId="virtualaccount-RelatedContractSelectedList"
            formReady={formReadySelect}
            contextPath="after"
            params={{id: state.id, bindStatus: 'selected'}}
            selectionType="multiple"
          />
        </Fieldset>
      </TopFixed>
    </div>
  );
}
</script>

<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import VirtualAccountSummary from './VirtualAccountSummary';
import RelatedContractDetail from './RelatedContractDetail';

const props = defineProps([]);

const _this = getCurrentInstance().proxy;

const state = reactive({});

const formReady = async (volist) => {
  _this.volist = volist;
  _this.volist.setColFixed(['virtualAccountNumber', 'accountOwner'], "left");

  _this.volist.addButton([{
      name: '新增取号',
      type: 'primary',
      permissionCode: 'B205',
      icon:'Icon-Form-Add-Nomal',
      onClick: add,
  }, {
      name: '维护关联合同',
      selectBind: true,
      permissionCode: 'B206',
      onClick: relatedContract,
  }]);
  // 关联合同
  _this.volist.setColumnTemplate('existsRelatedContract', (text, record, i) => {
    if (text === '1') return <a onClick={() => showDetail(record.id)}>{'详情'}</a>;
    return ' ';
  });
  isBtn();
}

const isBtn = () => {
  _this.$rest.get('/virtualAccount/isCanGenerateVirtualAccount', {}, null, 'after') .then(res => {
    // res.data false: 已关停 显示 开启账号新取 按钮
    const closeBtn = [{
      name: '关停账号新取',
      permissionCode: 'B203',
      onClick: close,
    }];
    const openBtn = [{
      name: '开启账号新取',
      permissionCode: 'B203',
      onClick: open,
    }];
    if (res) _this.volist.addButton(res.data ? closeBtn : openBtn);
  }).catch(err1 => {
  });
}

// 关联合同详情
const showDetail = (id) => {
  _this.$openModal(<RelatedContractDetail id={id}/>, {
    defaultButton: false,
    title: '关联合同',
    width: '70%',
  });
}

// 新增取号
const add = () => {
  _this.$rest.get('/virtualAccount/isCanGenerateVirtualAccount', {
  }, null, 'after') .then(res => {
    if (res) {
      if(!res.data) {
        _this.$Message.error('添加失败，当前新增取号功能已关停');
      } else {
        openM();
      }
    }
  }).catch(err1 => {
  });
}
const openM = () => {
  _this.$openModal(<VirtualAccountSummary/>, {
    defaultButton: true,
    title: '新增取号',
    width: '600px',
    refresh: tableRefresh,
    onOk: (modal, component, btn) => {
      component.save().then(data => {
        tableRefresh();
        modal.close();
      }).catch(e => {
        btn.setLoading(false);
      });
    },
    onCancel: (a, b) => {
    }
  });
}

// 维护关联合同
const relatedContract = () => {
  const selectedRow = _this.volist.getSelectedRow()
  _this.$flexTabs && _this.$flexTabs.open('维护关联合同', 'After/VirtualAccount/RelatedContract', {
    id: selectedRow.id,
    refresh: tableRefresh,
  });
}

// 关停账号新取
const close = () => {
  _this.$Modal.confirm({
    title: '确认',
    content: '关闭后将无法向虚拟账户中台发起取号操作，确认关停？',
    onOk: () => {
      _this.$rest.post('/virtualAccount/openAndClose', {'operateType':'0'}, null, 'after').then(res => {
        _this.$Message.success('关停成功！');
        _this.volist.updateBtn([{
          name: '开启账号新取',
          permissionCode: 'B203',
          onClick: open,
          index: 2,
        }]);
      }).catch(errr => {
        _this.$Notify.error(errr);
      });
    },
    onCancel: () => {
    }
  })
}

// 开启账号新取
const open = () => {
  _this.$Modal.confirm({
    title: '确认',
    content: '开启后可恢复向虚拟账户中台发起取号操作，确认开启？',
    onOk: () => {
      _this.$rest.post('/virtualAccount/openAndClose', {'operateType':'1'}, null, 'after').then(res => {
        _this.$Message.success('开启成功！');
        _this.volist.updateBtn([{
          name: '关停账号新取',
          permissionCode: 'B203',
          onClick: close,
          index: 2,
        }]);
      }).catch(errr => {
        _this.$Notify.error(errr);
      });
    },
    onCancel: () => {
    }
  })
}
const tableRefresh = () => {
  _this.volist.refresh();
}

const render = () => {
  return <div>
    <DataTable dataFormId="virtualaccount-VirtualAccountList"
      formReady={formReady}
      contextPath="after"
      autoScroll={true}
      pageSize={20} 
    />
  </div>;
}
</script>

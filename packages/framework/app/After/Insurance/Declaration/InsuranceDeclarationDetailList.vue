<template>
  <component :is='render'></component>
  <Modal v-show="state.open" :open="state.open" title="确认" @cancel="state.open=false" width="300px">
      <div class="modalTips">请确认本次确认范围</div>
      <template #footer>
          <div class="modalBtns">
              <a-button size="small" key="back" class="ant-btn-back" @click="state.open=false">关闭</a-button>
              <a-button size="small" key="back" class="ro-button-small" type="primary" @click="handleOnlySelf">仅自己</a-button>
              <a-button size="small" key="back"  class="ro-button-small" type="primary" @click="handleAll">全部</a-button>
          </div>
     </template>    
  </Modal>
</template>
<script lang="jsx" setup>

import { reactive, useAttrs } from 'vue';
import InsuranceAdjustReasonInfo from './insuranceAdjustReasonInfo.vue';
import {Modal} from 'ant-design-vue'
import {cache} from '@amix/tools'

let _this  = getCurrentInstance().proxy;
const props = defineProps({
  id: {
    type: String
  },
  declarationCycle: {
    type: String,
  },
  businessDirection: {
    type: String,
  },
  companyEntity: {
    type: String,
  },
  param: {
    type: Object
  },
  confirmStatus: {
    type: String,
  }
})

const queryParameter = {
  declarationCycle: props.declarationCycle,
  businessDirection: props.businessDirection,
  companyEntity: props.companyEntity
}
const attrs = useAttrs()
const state = reactive({
  id: '',
  infoReady: false,
  open:false
})

const styleObj = { display: 'block', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' };

const formReady = (voList) => {
  _this.voList = voList;

  _this.voList.setColumnTemplate('adjustReason', (text, record, i) => {
    return (
      <AutoTooltip title={text} style={styleObj}>
        {text}
      </AutoTooltip>
    );
  });
  //判断是否为非以发送
  if (props.confirmStatus==='2') {
    _this.voList.addButton([
      {
        icon: 'Icon-Btn-Download-4',
        name: '导出',
        onClick: () => handleExport()
      }
    ]);    
  }else{
    _this.voList.addButton([
    {
      type: 'primary',
      name: '一键确认',
      onClick: () => insuranceConfirmAll()
    },
    {
      type: 'primary',
      icon: 'Icon-Btn-Add-2',
      name: '新增',
      onClick: () => insuranceDelarationAddInfo()
    }, {
      type: 'primary',
      name: '修改',
      onClick: () => insuranceDelarationUpdateInfo()
    }, {
      type: 'primary',
      name: '删除',
      onClick: () => deleteSelectedRows()
    }, {
      type: 'primary',
      name: '终止投保',
      onClick: () => stopDeclaration()
    },  {
      icon: 'Icon-Btn-Download-4',
      name: '导出',
      onClick: () => handleExport()
    }, {
      type: 'primary',
      name: '取消确认',
      onClick: () => insuranceUnConfirmStatus()
    }

    ]);
  }


};

const dataReady = (voList) => {
};
const handleExport = () => {
  _this.voList.exportExcel(true, "保险申报详情.xlsx");
}
const stopDeclaration = () => {

  const selectedRow = _this.voList.getSelectedRow();
  if (!selectedRow) {
    _this.$Message.error("请选择要操作的数据");
    return;
  }
  _this.$openModal(<InsuranceAdjustReasonInfo params={selectedRow.insuranceDeclarationId} />, {
    title: <span><Icon type="API" />{'请输入调整原因'}</span>,
    defaultButton: true,
    width: '980px',
    onOk: (modal, component, btn) => {
      component.validate((err) => {
        if (err) {
          return;
        }
        const adjustReason = component.getAdjustReason()
        _this.voList.invoke('stopDeclaration', { insuranceInfo: selectedRow, adjustReason: adjustReason }).then(() => {
          modal.close();
          _this.voList.refresh()
        }).catch(e => {
          _this.$Message.error(e.message)
        })

      })
    },
    onCancel: (a, b) => { },
  })
}
const handleOnlySelf = () => {
  _this.voList.invoke('confirm', {
    queryParameter : queryParameter,
    range : 'owner'
  }).then(() => {
    _this.voList.refresh()
  }).catch(e => {
    _this.$Message.error(e.message)
  })
   setTimeout(() => {
    state.open=false;
   }, 500);
}
const handleAll = () => {
  queryParameter.range = 'all'
  _this.voList.invoke('confirm', { queryParameter }).then(() => {
    _this.voList.refresh()
  }).catch(e => {
    _this.$Message.error(e.message)
  })
   setTimeout(() => {
    state.open=false;
   }, 500);
}

const isBtnDisabled = () => {
  const roles = cache.getUser().roles;
  const allPermits = ['R0510', 'R0511'];
  const roleCodes = roles.map(role => role.code).filter(code => allPermits.includes(code));
  console.log('roleCodes', roleCodes);
  return roleCodes.length === 0;
}

const insuranceConfirmAll = () => {
  if (isBtnDisabled()) {
    handleOnlySelf();
  }
  else {
    state.open=true;//打开确认弹层
  }
}

const insuranceConfirmStatus = () => {
  const selectedRow = _this.voList.getSelectedRow();
  const confirmStatus = selectedRow.confirmStatus;
  const dataList = [];
  dataList.push(selectedRow)
  if (confirmStatus === '0') {
    _this.voList.invoke('confirm', { insuranceInfo: dataList }).then(() => {
      _this.voList.refresh()

    }).catch(e => {
      _this.$Message.error(e.message)
    })
  } else {
    _this.$Message.error("申报已确认，不需重复确认")
  }
}

const insuranceUnConfirmStatus = () => {
  const selectedRow = _this.voList.getSelectedRow();
  if (!selectedRow) {
    _this.$Message.error("请选择要操作的数据");
    return;
  }
  const confirmStatus = selectedRow.confirmStatus;
  if (confirmStatus === '1') {
    _this.voList.invoke('unConfirm', { insuranceInfo: selectedRow }).then(() => {
      _this.voList.refresh()

    }).catch(e => {
      _this.$Message.error(e.message)
    })
  } else {
    _this.$Message.error("数据未确认，无需取消确认")
  }
}

const insuranceDelarationAddInfo = () => {
  _this.$flexTabs.open('保险申报新增', 'After/Insurance/Declaration/InsuranceDeclarationAddInfo',
    {
      declarationCycle: props.declarationCycle,
      businessDirection: props.businessDirection,
      companyEntity: props.companyEntity,
      id: null,
      preId: props.param.__id
    });
}
const insuranceDelarationUpdateInfo = () => {
  const selectedRow = _this.voList.getSelectedRow();
  if (!selectedRow) {
    _this.$Message.error("请选择要操作的数据");
    return;
  }
  if (selectedRow.confirmStatus !== '0') {
    _this.$Message.error("请选择待确认数据");
    return;

  }
  _this.$flexTabs.open('保险申报修改', 'After/Insurance/Declaration/InsuranceDeclarationAddInfo',
    {
      declarationCycle: props.declarationCycle,
      businessDirection: props.businessDirection,
      companyEntity: props.companyEntity,
      id: selectedRow.insuranceDeclarationId,
      preId: props.param.__id

    });
}

const deleteSelectedRows = () => {
  const selectedRow = _this.voList.getSelectedRow();
  if (!selectedRow) {
    _this.$Message.error("请选择要操作的数据");
    return;
  }
  if (_this.voList.getData().size() === 1) {
    _this.$Message.error("至少保留一条数据。");
    return
  }
  _this.$openModal(<InsuranceAdjustReasonInfo params={selectedRow.insuranceDeclarationId} />, {
    title: <span><Icon type="API" />{'请输入调整原因'}</span>,
    defaultButton: true,
    width: '980px',
    onOk: (modal, component, btn) => {
      component.validate((err) => {
        if (err) {
          return;
        }
        const adjustReason = component.getAdjustReason()
        _this.voList.invoke('deleteInsurance', { insuranceInfo: selectedRow, adjustReason: adjustReason }).then(() => {
          modal.close();
          _this.voList.refresh()
        }).catch(e => {
          _this.$Message.error(e.message)
        })
      })

    },
    onCancel: (a, b) => { },
  })
}

const render = () => {
  return (
    <div>
      <div style={{height:'24px',background:'rgb(244, 245, 249)'}}></div>
      
    <DataTable
      dataFormId="insurance-insuranceDeclarationDetailList"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      autoScroll={true}
      minusY={20}
      pageSize={20}
      params={queryParameter}
    />
  </div>
  )
}
</script>
<style scoped>
.modalBtns{
  font-size: 12px;
  .ant-btn{
    height: 28px;
  }
}
</style>
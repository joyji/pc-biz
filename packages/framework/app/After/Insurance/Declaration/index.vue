<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import { Button,Currency } from '@amix/components';
import insuranceDeclarationConfirmStatistics from './insuranceDeclarationConfirmStatistics'

let _this  = getCurrentInstance().proxy;
_this.voList = null

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton([
    {
      type: 'primary',
      icon: 'Icon-Btn-Download-4',
      name: '导出',
      onClick: () => handleExport()
    },
  ]);
  showOpeartion()
  confirmStatusDetial();
};
const handleExport = (voList) => {
  _this.voList.exportExcel(true, '保险申报明细.xlsx');
}
const showOpeartion = () => {
  const roles = _this.$cache.getUser().roles;
  // 商务组负责人 商务专家
  const roleIds = ['R0511', 'R0510'];
  _this.voList.setColumnTemplate('operator', (text, record, index) => {
    //判断只有商务负责人才展示 差异对比和发送邮件按钮
    if(roles.some(item=>roleIds.includes(item.id))){
      return (
        <div>
          <a onClick={() => showFile(record)}>查看明细</a>  &nbsp;&nbsp;
          {record.confirmStatus === '1' && <a onClick={() => openContrastList(record)}>差异对比</a>} &nbsp;&nbsp;
          {record.confirmStatus === '1' && <a onClick={() => sendEmailComfirm(record)}>发送邮件</a>}&nbsp;
        </div>
      )
    }else{
       return (
          <div>
          <a onClick={() => showFile(record)}>查看明细</a>  &nbsp;&nbsp;
        </div>
        )
    }

    

  })
}


const confirmStatusDetial = () => {
  const roles = _this.$cache.getUser().roles;
  _this.voList.setColumnTemplate('confirmStatus', (text, record, index) => {
    //判断只有商务负责人才展示 且状态为待确认的才展示超链接
    if(roles.some(item=>item.id==='R0510')&&record.confirmStatus === '0'){
       return (
        <div>
          <a onClick={() => openConfirmStatistics(record)}>{text}</a>
        </div>
      );
    }
  });
}
const showFile = (record) => {
  openTextTemplateInfo(record)
}

const sendEmailComfirm = (record) => {
  _this.$Modal.confirm({
    title: '请确认',
    content: '是否发送邮件',
    onOk: () => {
      sendEmail(record)
    },
    onCancel: ()=>{
    }
  });
}

const sendEmail = (record) => {
  _this.$openLoading('邮件发送中...')
  _this.voList.invoke('sendEmail', record).then(() => {
    _this.$Message.success('邮件发送成功！');
    _this.voList.refresh();
    _this.$closeLoading()
  }).catch(e => {
    console.log('邮件发送失败', e);
    _this.$Message.error(e.message);
    _this.$closeLoading()
  });
}
const openTextTemplateInfo = (record) => {
  _this.$flexTabs.open('保险申报详情', 'After/Insurance/Declaration/InsuranceDeclarationDetailList',
    {
      declarationCycle: record.declarationCycle,
      businessDirection: record.businessDirection,
      companyEntity: record.companyEntity,
      confirmStatus: record.confirmStatus
    });
};
const openContrastList = (record) => {
  _this.$flexTabs.open('差异对比', 'After/Insurance/Declaration/InsuranceDeclarationContrastList',
    {
      declarationCycle: record.declarationCycle,
      businessDirection: record.businessDirection,
      companyEntity: record.companyEntity
    });
};


const openConfirmStatistics = (record) => {
  _this.$openModal(<insuranceDeclarationConfirmStatistics declarationCycle={record.declarationCycle} businessDirection={record.businessDirection} companyEntity={record.companyEntity} />, {
    defaultButton: true,
    title: '确认情况',
    width: '1200px',
    onOk: (modal, component, btn) => {
      modal.close();
    },
    onCancel: (a, b) => {
    }
  });
};

const dataReady = (voList) => {
  _this.voList=voList;
};


const render = () => {
  return (
    <div>
      <DataTable
        dataFormId="insurance-InsuranceDeclarationList"
        formReady={formReady}
        dataReady={dataReady}
        contextPath="after"
        autoScroll={true}
        pageSize={20}
        // enableTotal
      />
    </div>
  )
}
</script>
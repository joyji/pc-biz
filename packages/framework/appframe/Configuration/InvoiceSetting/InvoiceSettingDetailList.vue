<script lang="jsx" setup>

import {DataTable, EditTable, SelectMulti} from "@amix/components";


let _this  = getCurrentInstance().proxy;
const props = defineProps({settingId: String, invoiceSettingDetailInfoRef: Object, operation: String,setListReady:Function,getInvoiceType:Function});

const formReady = (volist) => {
    _this.volist = volist;
    _this.volist.addButton([
        {
            name: '新增',
            type: 'primary',
            onClick: add
        },
        {
            name: '删除',
            type: 'danger',
            onClick: deleteRow
        }
    ])
    const invoiceTargetDict = _this.volist.getColumnDict('invoiceTarget');
    const invoiceContentCodeDict = _this.volist.getColumnDict('invoiceContentCode')
    const invoiceDescCodeDict =_this.volist.getColumnDict('invoiceDescCode')


    /*
        承租人开票对象、收付对象；
        若款项名称为首付款、租前息、租金、本金、利息、留购价款、罚息，
        则开票对象默认为承租人开票对象；否则为收付对象；
     */
    // _this.volist.setColumnTemplate('invoiceTarget', (text, record, index) => {
    //     let options = invoiceTargetDict
    //     if (!record.paymentName) {
    //         return null;
    //     }
    //     if (['feetype5', 'feetype4', 'Rent', 'RentCapital', 'RentInterest', 'Penalty'].includes(record.paymentName)) {
    //         options = invoiceTargetDict.filter(item => ['1'].includes(item.code))
    //     } else {
    //         options = invoiceTargetDict.filter(item => ['2'].includes(item.code))
    //     }
    //     return <div class={'ro-table-editableCell'}>
    //         <div class={`ro-data-table-td-required ro-data-table-td-com`}>
    //             <Select options={options}
    //                     value={text}
    //                     onChange={value => record.invoiceTarget = value}
    //                     isTable={true}/>
    //         </div>
    //     </div>
    //
    // })

    _this.volist.setColumnTemplate('invoiceContentCode', (text, record, index) => {
      // 更加款项设置选项
      let options = getContentCodeOptions(record);

      return <div class={'ro-table-editableCell'}>
        <div class={`ro-data-table-td-required ro-data-table-td-com`}>
          <Select options={options||[]}
                       value={record.invoiceContentCode}
                       onChange={(value,list) => {
                         record.invoiceContentCode = value;
                         record.invoiceContent = invoiceContentCodeDict.filter(item => list.includes(item.code)).map(i=>i.name).join(',');
                         record.options=options;
                       }} isTable={true}/>
        </div>
      </div>
    })



    _this.volist.setColumnTemplate('invoiceDescCode', (text, record, index) => {
      let options = getDescCodeOptions(record);

        return <div class={'ro-table-editableCell'}>
                <Select options={options||[]}
                        value={record.invoiceDescCode}
                        onChange={(value,list) => {
                            record.invoiceDescCode = value;record.invoiceDesc = invoiceDescCodeDict.filter(item => list.includes(item.code)).map(i=>i.name).join(',');
                        }}
                        isTable={true}/>
                 </div>
    })

}


const getContentCodeOptions=(record)=>{
  console.log("111111",props.getInvoiceType&&props.getInvoiceType())
  let invoiceType = props.getInvoiceType?props.getInvoiceType():null;

  const invoiceContentCodeDict = _this.volist.getColumnDict('invoiceContentCode');
  let options = invoiceContentCodeDict
  if (!record.paymentName) {
    return null;
  }
  if (record.paymentName === 'feetype1') { // 承租人手续费
    options = invoiceContentCodeDict.filter(item => ['InvoiceContent.4'].includes(item.code))
  } else if (record.paymentName === 'feetype2' || record.paymentName === 'feetype20') {
    options = invoiceContentCodeDict.filter(item => ['InvoiceContent.3'].includes(item.code))
  } else if (record.paymentName === 'feetype5') {
    options = invoiceContentCodeDict.filter(item => ['InvoiceContent.1'].includes(item.code))
  } else if (record.paymentName === 'feetype3' || record.paymentName === 'feetype24') {
    options = invoiceContentCodeDict.filter(item => ['InvoiceContent.5'].includes(item.code))
  } else if (record.paymentName === 'feetype26') { // 销售服务费
    options = invoiceContentCodeDict.filter(item => ['InvoiceContent.15', 'InvoiceContent.16'].includes(item.code))
  } else if (record.paymentName === 'feetype25') { // 贴息
    options = invoiceContentCodeDict.filter(item => ['InvoiceContent.11', 'InvoiceContent.12', 'InvoiceContent.13'].includes(item.code))
  } else if (record.paymentName === 'feetype21') { // 保险费
    options = invoiceContentCodeDict.filter(item => ['InvoiceContent.6'].includes(item.code))
  } else if (record.paymentName === 'feetype8') { // 其他收入
    options = invoiceContentCodeDict.filter(item => ['InvoiceContent.7'].includes(item.code))
  } else if (record.paymentName === 'feetype4') { // 留购价
    options = invoiceContentCodeDict.filter(item => ['InvoiceContent.9'].includes(item.code))
  } else if (record.paymentName === 'RentCapital') { // 本金
    //【租金：本金部分】要改成“本金一次性开发票，利息分次开发票”只要“设备名称”这个选项，而“发票分期开具，本金、利息分开开票”只要“1、业务合同编号+第x期+本金2、业务合同编号+第x期+租金，这两个选项
    if("Disposable"==invoiceType){
      options = invoiceContentCodeDict.filter(item => ['InvoiceContent.14'].includes(item.code))
    }else if("InterestInvoice"==invoiceType||"NotInvoice"==invoiceType){
      options = invoiceContentCodeDict.filter(item => ['InvoiceContent.17','InvoiceContent.8'].includes(item.code))
    }else {
      options = invoiceContentCodeDict.filter(item => ['InvoiceContent.17','InvoiceContent.8','InvoiceContent.14'].includes(item.code))
    }
  } else if (record.paymentName === 'RentInterest') { // 利息
    options = invoiceContentCodeDict.filter(item => ['InvoiceContent.18','InvoiceContent.8'].includes(item.code))
  } else if (record.paymentName === 'Penalty') { // 罚息
    options = invoiceContentCodeDict.filter(item => ['InvoiceContent.10'].includes(item.code))
  } else if (record.paymentName === 'Rent') { // 罚息
    options = invoiceContentCodeDict.filter(item => ['InvoiceContent.8'].includes(item.code))
  } else if (record.paymentName === 'feetype9') { // 租前息
    options = invoiceContentCodeDict.filter(item => ['InvoiceContent.2'].includes(item.code))
  } else {
    options = []
  }
  return options;
}



const getDescCodeOptions=(record)=>{
  const invoiceDescCodeDict = _this.volist.getColumnDict('invoiceDescCode');
  let options = invoiceDescCodeDict;

  if (record.paymentName === 'feetype25' || record.paymentName === 'feetype26') { // 供应商贴息费和销售服务费
    options = invoiceDescCodeDict.filter(item => ['InvoiceDesc.1', 'InvoiceDesc.2'].includes(item.code))
  } else if (record.paymentName === 'Rent') {
    options = invoiceDescCodeDict.filter(item => ['InvoiceDesc.3','InvoiceDesc.4'].includes(item.code))
  } else {
    options = [];
  }
  return options;
}

const dataReady = () =>{
    props.setListReady&&props.setListReady()
}

const add = () => {
    while (!props.invoiceSettingDetailInfoRef) { /* empty */
    }
    const invoiceSettingData = props.invoiceSettingDetailInfoRef.getData();
    if (!invoiceSettingData.bizType) {
        _this.$Message.error('请选择业务形态');
        return;
    }
    _this.volist.addRow({settingId: props?.settingId})
}

const validate = (callback) => {
    const data = _this.volist.getData();
    if (data.length === 0) {
        callback(false);
        return;
    }
    _this.volist.validate('configuration-InvoiceSettingDetailList', data, callback)
}

const deleteRow = () => {
    const row = _this.volist.getSelectedRow();
    if (!row || row.length === 0) {
        _this.$Message.error("请选中一条记录");
        return;
    }
    if (props.operation === 'add' || !row.detailId) {
        _this.volist.removeRows(row);
    } else if (props.operation === 'modify' || row.detailId) {
        _this.$Modal.confirm({
            title: '删除确认',
            content: `您确定删除吗？删除后数据不可恢复！`,
            okText: '确定',
            cancelText: '取消',
            onOk: () => {
                _this.volist.removeRows(row);
                _this.volist.deleteRow(row);
            }
        });

    }
}

const getColumnDict = (itemId) => {
    return _this.volist.getColumnDict(itemId);
}

const setData = (itemId, value) => {
    const datasource = _this.volist.getData();
    datasource.forEach(item => item[itemId] = value)
    _this.volist.setData(datasource);
}

const getData = () => {
  const datasource = _this.volist.getData();
  datasource.forEach(item => item.options =JSON.stringify(getContentCodeOptions(item)) );
  datasource.forEach(item => item.descOptions = JSON.stringify(getDescCodeOptions(item)));
  return datasource;
}

const setColumnDict = (itemId, dict) => {
    _this.volist.setColumnDict(itemId, dict)
}

const tableOnChange = (record, code) => {
    if (code === 'paymentName') {
        if (['feetype5', 'feetype4', 'Rent', 'RentCapital', 'RentInterest', 'Penalty'].includes(record.paymentName)) {
            // record.invoiceTarget = '1';
            _this.volist.setDataRow({invoiceTarget:'1'},record.__key)
        } else {
            _this.volist.setDataRow({invoiceTarget:'2'},record.__key)

        }
      // 根据款项设置默认发票类型 #IJ1W

    }
}

const _render = () => {
    return (
        <DataTable
            dataFormId="configuration-InvoiceSettingDetailList"
            params={{settingId: props?.settingId}}
            formReady={formReady}
            dataReady={dataReady}
            editMode={true}
            onChange= {tableOnChange}
            showPagination = {false}
            pageSize = {0}
            disableAutoScroll={true}
        />
    )
}

defineExpose({getColumnDict, setColumnDict, setData, validate, getData})
</script>

<template>
    <component :is="_render"/>
</template>

<style lang="less">

</style>
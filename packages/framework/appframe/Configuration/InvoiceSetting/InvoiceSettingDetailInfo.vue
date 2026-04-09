<script lang="jsx" setup>


    import {DetailInfo} from "@amix/components";
    
    let _this  = getCurrentInstance().proxy;
    const props = defineProps({settingId: String, invoiceSettingDetailListRef: Object,invoiceTypeOnChange:Function})

    const formReady = (voinfo) => {
        _this.voinfo = voinfo;

        voinfo.setItemOnChange('bizType', bizTypeOnChange);
      invoiceTypeOnChange(voinfo.getValue('invoiceType'))
        voinfo.setItemOnChange('invoiceType',invoiceTypeOnChange)
        _this.invoiceTypeDict = voinfo.getDictItems('invoiceType');
        _this.invoiceCategoryDict = voinfo.getDictItems('invoiceCategory');
    }

    const dataReady = (voinfo) => {
        const bizType = voinfo.getValue('bizType');
        if (bizType) {
            if (bizType === 'BackLease') {
                _this.voinfo.setItemDict('invoiceType', _this.invoiceTypeDict.filter(item => item.code === 'NotInvoice'));
                _this.voinfo.setItemDict('invoiceCategory', _this.invoiceCategoryDict.filter(item => item.code === 'invoicetype9'));
                props.invoiceSettingDetailListRef.setColumnDict('invoiceCategory', _this.invoiceCategoryDict.filter(item => ['invoicetype8','invoicetype9','invoicetype10'].includes(item.code)));
            } else if (bizType === 'DirectLease') {
                _this.voinfo.setItemDict('invoiceType', _this.invoiceTypeDict.filter(item => item.code !== 'NotInvoice'));
                _this.voinfo.setItemDict('invoiceCategory', _this.invoiceCategoryDict.filter(item => item.code === 'invoicetype9' || item.code === 'invoicetype10'));
                props.invoiceSettingDetailListRef.setColumnDict('invoiceCategory',  _this.invoiceCategoryDict.filter(item => ['invoicetype8','invoicetype9','invoicetype10'].includes(item.code)));
            }
        }else {
            _this.voinfo.setItemDict('invoiceType',[])
            _this.voinfo.setItemDict('invoiceCategory',[])
            props.invoiceSettingDetailListRef.setColumnDict('invoiceCategory',  []);
        }
    }

    /**
     * 	业务形态为回租，则码值为：①每期开具利息发票和本金收据（不开具本金发票）；
     * 	业务形态为直租，则码值为：①本金一次性开发票，利息分次开发票②发票分期开具，按每期租金开票③发票分期开具，本金、利息分开开票；
     *
     * 	业务形态为回租，则码值为：数电票普票
     * 	业务形态为直租，则码值为：数电票专票、数电票普票
     */
    const bizTypeOnChange = (value) => {
        if (value === 'BackLease') {
            _this.voinfo.setItemDict('invoiceType', _this.invoiceTypeDict.filter(item => item.code === 'NotInvoice'));
            _this.voinfo.setItemDict('invoiceCategory', _this.invoiceCategoryDict.filter(item => item.code === 'invoicetype9' || item.code === 'invoicetype10'));
            props.invoiceSettingDetailListRef.setColumnDict('invoiceCategory', _this.invoiceCategoryDict.filter(item => ['invoicetype8','invoicetype9','invoicetype5','invoicetype10'].includes(item.code)));
        } else if (value === 'DirectLease') {
            _this.voinfo.setItemDict('invoiceType', _this.invoiceTypeDict.filter(item => item.code !== 'NotInvoice'));
            _this.voinfo.setItemDict('invoiceCategory', _this.invoiceCategoryDict.filter(item => item.code === 'invoicetype9' || item.code === 'invoicetype10'));
            props.invoiceSettingDetailListRef.setColumnDict('invoiceCategory',  _this.invoiceCategoryDict.filter(item => ['invoicetype8','invoicetype9','invoicetype10','invoicetype5'].includes(item.code)));
        } else {
            _this.voinfo.setItemDict('invoiceType',[])
            _this.voinfo.setItemDict('invoiceCategory',[])
            props.invoiceSettingDetailListRef.setColumnDict('invoiceCategory',  []);
        }

        _this.voinfo.setValue('invoiceType', null);
        _this.voinfo.setValue('invoiceCategory', null);
        props.invoiceSettingDetailListRef.setData('invoiceCategory', null);
    }
    const invoiceTypeOnChange = (value) =>{
      props.invoiceTypeOnChange&&props.invoiceTypeOnChange(value)
    }
    const getData = () => {
        return _this.voinfo.getData();
    }

    const saveData = (datalist = [], callback) => {
        const data = _this.voinfo.getData();
        _this.voinfo.saveData(callback, {...data, datalist});
    }

    const _render = () => {
        return (
            <DetailInfo
                dataFormId="configuration-InvoiceSettingDetailInfo"
                params={{settingId: props?.settingId}}
                formReady={formReady}
                dataReady={dataReady}
            />
        )
    }

    defineExpose({getData, saveData})

</script>

<template>
    <component :is="_render"/>
</template>

<style lang="less">

</style>
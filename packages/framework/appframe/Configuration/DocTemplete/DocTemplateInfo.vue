<script lang="jsx" setup>

    
    import {DetailInfo,Select} from "@amix/components";

    let _this  = getCurrentInstance().proxy;
    const props = defineProps({
        templateId: String
    })

    const _render = () => {
        return (
            <DetailInfo
                dataFormId = 'configuration-ContractTemplateDetailInfo'
                params={{templateId: props.templateId}}
                formReady = {formReady}
                dataReady = {dataReady}
            />
        )
    }

    const formReady = (voinfo) => {
        _this.voinfo = voinfo;
        _this.templateCategoryDictItems = _this.voinfo.getDictItems('templateCategory');
        _this.templateSubcategoryDictItems = _this.voinfo.getDictItems('templateSubcategory');
        _this.voinfo.setItemOnChange('templateCategory', (val) => templateCategoryOnChange(val));
        _this.voinfo.setItemOnChange('thirdPartyCreditText', (val) => thirdPartyCreditTextOnChange(val));
        const options = [];
        for(let i =1;i<11;i++){
            options.push({
                code:i,
                name:i.toString()
            })
        }
        _this.voinfo.setItemTemplate('esignOrder', (text, record) => {
            return (
                    <Select options={options} value={text} />
            )
        })
    }

    const dataReady = (voinfo) => {
        _this.voinfo = voinfo;

        const templateCategory = _this.voinfo.getValue('templateCategory');
        if (templateCategory) {
            _this.voinfo.setItemDict('templateSubcategory',
                _this.templateSubcategoryDictItems.filter((item) => item.code.startsWith(templateCategory)));
        } else {
            const templateSubcategory = _this.voinfo.getValue('templateSubcategory');
            if (!templateSubcategory) {
                _this.voinfo.setItemDict('templateSubcategory', []);
            }
        }

        const thirdPartyCreditText = _this.voinfo.getValue('thirdPartyCreditText');
        if (!thirdPartyCreditText) {
            _this.voinfo.setValue('thirdPartyCreditText', '0');
            // _this.voinfo.setItemVisible('thirdPartyOrg', false);
        } else {
            if (thirdPartyCreditText === '0') {
                _this.voinfo.setItemRequired('thirdPartyOrg', false);
                _this.voinfo.setItemVisible('thirdPartyOrg', false);
            } else if (thirdPartyCreditText === '1') {
                _this.voinfo.setItemRequired('thirdPartyOrg', true);
                _this.voinfo.setItemVisible('thirdPartyOrg', true);
            }
        }
    }

    const templateCategoryOnChange = (value) => {
        if (value) {
            _this.voinfo.setValue('templateSubcategory', null);
            _this.voinfo.setItemDict('templateSubcategory', _this.templateSubcategoryDictItems.filter((item) => item.code.startsWith(value)));
        }
    }

    const thirdPartyCreditTextOnChange = (value) => {
        if (value === '0') {
            _this.voinfo.setItemRequired('thirdPartyOrg', false);
            _this.voinfo.setItemVisible('thirdPartyOrg', false);
        } else if (value === '1') {
            _this.voinfo.setItemRequired('thirdPartyOrg', true);
            _this.voinfo.setItemVisible('thirdPartyOrg', true);
        }
    }

    const save = (cb) => {
        console.log(_this.voinfo.getData())
        _this.voinfo.saveData((err, data) => {
            cb && cb(err, data);
        })
    }
    defineExpose({
        save
    })
</script>

<template>
  <component :is="_render"/>
</template>

<style scoped lang="less">

</style>
<script lang="jsx" setup>

    import {DetailInfo} from "@amix/components"
    
    let _this  = getCurrentInstance().proxy
    const props = defineProps({
        id: String,
        doclistCode: String,
        itemId: String,
    })

    const formReady = (voinfo) => {
        _this.voinfo = voinfo;

        _this.voinfo.setItemSuffix('procDefName', () => {
            return <DataTablePicker
                dataFormId="configuration-WorklfowDefinitionList" pageSize={999}
                                    title='选择流程'
                                    hideAdBtn
                                    onOk={(e, row) => {
                                        _this.voinfo.setData({
                                            procDefKey: row.procDefKey,
                                            procDefName: row.procDefName
                                        })
                                        _this.voinfo.setItemDict('nonAllowUploadTaskDefKey', row.nodeList);
                                        _this.voinfo.setItemDict('nonAllowDeleteTaskDefKey', row.nodeList);
                                        _this.voinfo.setItemDict('mustTaskDefKey', row.nodeList);                                        
                                    }} />;
        })
    }

    const dataReady = () => {
        _this.voinfo.setData({
            doclistCode: props.doclistCode,
            itemId: props.itemId,
        })
        const dictItems = _this.voinfo.getDictItems('procDefKey');
        console.log('dictItems', dictItems);
        const procDefKey = _this.voinfo.getValue('procDefKey');
        if (procDefKey) {
            _this.voinfo.setValue('procDefName', dictItems.find((item) => item.code === procDefKey)?.name);
            _this.voinfo.setItemDict('nonAllowUploadTaskDefKey', dictItems.find((item) => item.code === procDefKey)?.children)
            _this.voinfo.setItemDict('nonAllowDeleteTaskDefKey', dictItems.find((item) => item.code === procDefKey)?.children)
            _this.voinfo.setItemDict('mustTaskDefKey', dictItems.find((item) => item.code === procDefKey)?.children)
        }
    }


    const save = (cb) => {
        _this.voinfo.saveData((err,res) => {
            cb && cb(err, res)
        })
    }

    const _render = () => {
        return (
            <DetailInfo
                dataFormId="configuration-DoclistItemPropertyDetailInfo"
                params={{id: props.id}}
                formReady= {formReady}
                dataReady={dataReady}
            />
        )
    }

    defineExpose({save})
</script>

<template>
    <component :is="_render"/>
</template>

<style lang="less">

</style>
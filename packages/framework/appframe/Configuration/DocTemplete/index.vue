<template>
    <component :is="_render"/>
</template>
<script lang="jsx" setup>

import DocTemplateInfo  from "./DocTemplateInfo.vue";
import DocTemplateInfoForCondition from "./DocTemplateInfoForCondition.vue";
import {rest} from '@amix/components'

let _this  = getCurrentInstance().proxy;

const formReady = (volist) => {
    _this.volist = volist;
        volist.addButton([
        {
            name: '合同模板同步',
            type: 'primary',
            permissionCode: 'B531',
            onClick: syncTemplate
        },
        {
            name: '修改',
            type: 'primary',
            permissionCode: 'B532',
            onClick: modify
        },
        {
            name: '勾选条件配置',
            type: 'primary',
            permissionCode: 'B533',
            onClick: modifyCondition
        },
        {
            name: '批量下载',
            type: 'primary',
            permissionCode: 'B534',
            onClick: batchDownload
        },
    ]);

    _this.volist.setColumnTemplate('templateName', (text, record) => {
        return <a onClick={() => downloadTemplate(record)}>{text}</a>
    })

    _this.volist.setColumnTemplate('docName', (text, record) => {
        return <a onClick={() => downloadOriginTemplate(record)}>{text}</a>
    })
}

const downloadTemplate = (record) => {
    // console.log(_this)
    rest.download(`/doc/template/download/${record.docId}`, 'post', {filename: record.docName})
}

const downloadOriginTemplate = (record) => {
    // console.log(_this)
    if (!record.originDocId) {
        _this.$Message.info('原合同模板文件不存在，请同步合同模板');
        return
    }
    rest.download(`/doc/template/download/${record.originDocId}`, 'post', {filename: record.docName})
}

const modify = () => {
    const rows = _this.volist.getSelectedRows();
    if (!rows || rows.length === 0 || rows.length > 1) {
        _this.$Message.error("请选择一条记录");
        return;
    }
    _this.$openModal(<DocTemplateInfo templateId={rows[0].templateId}/>, {
        defaultButton: true,
        width: '70%',
        title: '合同模板修改',
        onOk: (modal, component, btn) => {
            component.save((error, res) => {
                if (!error) {
                    modal.close();
                    _this.volist.refresh();
                }
                btn.setLoading(false);
            })

        }
    })
}

const modifyCondition = () => {
    const rows = _this.volist.getSelectedRows();
    if (!rows || rows.length === 0 || rows.length > 1) {
        _this.$Message.error("请选择一条记录");
        return;
    }
    _this.$openModal(<DocTemplateInfoForCondition templateId={rows[0].templateId}/>, {
        defaultButton: true,
        width: '70%',
        title: '默认勾选条件配置',
        onOk: (modal, component, btn) => {
            component.save((error, res) => {
                if (!error) {
                    modal.close();
                    _this.volist.refresh();
                }
                btn.setLoading(false);
            })

        }
    })
}

const batchDownload = () => {
    const rows = _this.volist.getSelectedRows();
    if (!rows || rows.length === 0) {
        _this.$Message.error('请选择至少一条记录');
        return;
    }
    rest.download('/doc/template/batch/download', 'post', rows.map(item => item.docId), null, '1')
        .catch(e => {
            _this.$Message.error(e.message)
        })
}

const syncTemplate = () => {
    _this.$rest.post('/doc/template/sync', {})
        .then(() => {
            _this.$Message.success('同步完成');
            _this.volist.refresh();
        })
}

const _render = () => {
    return (
        <DataTable 
            dataFormId = 'configuration-ContractTemplateList'
            formReady = {formReady}
            pageSize = {20}
            selectionType="multiple"            
            autoScroll={true}
        />
    )
}

</script>
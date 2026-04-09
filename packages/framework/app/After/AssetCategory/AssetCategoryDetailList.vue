<template>
    <component :is="render"></component>
</template>
<script lang="jsx" setup>
import SysFiveEdit from './SysFiveEdit';
import SysManageEdit from './SysManageEdit';
import { Upload, AutoTooltip } from '@amix/components';

const _this = getCurrentInstance().proxy;

const props = defineProps(['data', 'param', 'taskKey', 'readOnly', 'createdBy', 'preFiveRef', 'preManageRef', 'baseInfoRef']);

const formReady = async (voList) => {
    _this.voList = voList;
    // 发起岗
    if (!props.readOnly && props.taskKey === 'AssetCategoryProcess_01') {
        voList.addButton({
            name: '重新跑批',
            type: 'primary',
            onClick: handleReRun,
        });
        _this.voList.addTemplate([
            <Upload
                name='导入测算表'
                action={`/assetcategory/importDetailList/${props.param.applyId}`}
                onChange={importCallback}
                customDocumentSuffix={['.xls', '.xlsx']}
            />
        ])
        voList.addButton({
            name: '导出测算表',
            onClick: handleExportDetailList,
        });
    } else if (!props.readOnly && props.taskKey === 'AssetCategoryProcess_05') {

        voList.addButton({
            name: '导出测算表',
            onClick: handleExportDetailList,
        });
        _this.voList.addTemplate([
            <Upload
                name='导入调整清单'
                action={`/assetcategory/importClassLevel/${props.param.applyId}`}
                onChange={importCallback}
                customDocumentSuffix={['.xls', '.xlsx']}
            />
        ])
        voList.addButton({
            name: '导出调整清单',
            onClick: handleExportClassLevelList,
        });
    } else {
        voList.addButton({
            name: '导出测算表',
            onClick: handleExportDetailList,
        });
        voList.addButton({
            name: '导出调整清单',
            onClick: handleExportClassLevelList,
        });
    }

    const styleC = { width: '300px', maxHeight: '66px', overflowY: 'auto' };
    // 认定理由-合同维度（点击可编辑） sysFiveClassContractReason
    _this.voList.setColumnTemplate('sysFiveClassContractReason', (text, record, i) => {
        if (text) return h(AutoTooltip, { title: text }, [h('div', { class: 'txtSpace', style: styleC, innerHTML: text, onClick: () => openSysFive('认定理由调整（五级分类）', '01', record.id) })]);
        return '';
    });
    // 认定理由-客户维度（点击可编辑） sysFiveClassCustReason
    _this.voList.setColumnTemplate('sysFiveClassCustReason', (text, record, i) => {
        if (text) return h(AutoTooltip, { title: text }, [h('div', { class: 'txtSpace', style: styleC, innerHTML: text, onClick: () => openSysFive('认定理由调整（五级分类）', '02', record.id) })]);
        return '';
    });
    // 认定理由-合同维度（点击可编辑） sysManageClassContractReason
    _this.voList.setColumnTemplate('sysManageClassContractReason', (text, record, i) => {
        if (text) return h(AutoTooltip, { title: text }, [h('div', { class: 'txtSpace', style: styleC, innerHTML: text, onClick: () => openManage('认定理由调整（管理分类）', '01', record.id) })]);
        return '';
    });
    // 认定理由-客户维度（点击可编辑） sysManageCustReason
    _this.voList.setColumnTemplate('sysManageCustReason', (text, record, i) => {
        if (text) return h(AutoTooltip, { title: text }, [h('div', { class: 'txtSpace', style: styleC, innerHTML: text, onClick: () => openManage('认定理由调整（管理分类）', '02', record.id) })]);
        return '';
    });
    // 本期五级分类认定建议 nowFiveClass 可编辑
    // 本期管理分类认定建议 nowManageClass 可编辑

    if (!props.readOnly && props.taskKey === 'AssetCategoryProcess_01') {
        _this.voList.setColumnsEditMode(['nowFiveClass', 'nowManageClass']);
    }

    _this.voList.setColFixed(['contractNo'], "left");
}

const openSysFive = (t, i, id) => {
    if (props.readOnly || props.taskKey !== 'AssetCategoryProcess_01') {
        return;
    }
    _this.$openLoading();
    const getUrl = '/assetcategory/getReasonInfo/' + i + '/' + id;
    const saveUrl = '/assetcategory/updateReasonInfo/' + i + '/' + id;
    _this.$rest.get(getUrl, {}, null, 'after').then((res) => {
        _this.$closeLoading();
        if (res.code === '00000000') {
            _this.$openModal(<SysFiveEdit saveUrl={saveUrl} sysD={res.data} id={id} />, {
                defaultButton: true,
                title: t,
                width: '700px',
                onOk: (modal, component, btn) => {
                    component.save().then(data => {
                        _this.voList.refresh()
                        modal.close();
                    }).catch(e => {
                    });
                },
                onCancel: () => {
                }
            });
        } else {
            _this.$Message.error(res.msg);
        }
    });
}

const openManage = (t, i, id) => {
    if (props.readOnly || props.taskKey !== 'AssetCategoryProcess_01') {
        return;
    }
    const getUrl = '/assetcategory/getManageReasonInfo/' + i + '/' + id;
    const saveUrl = '/assetcategory/updateManageReasonInfo/' + i + '/' + id;
    _this.$openLoading();
    _this.$rest.get(getUrl, {}, null, 'after').then((res) => {
        _this.$closeLoading();
        if (res.code === '00000000') {
            _this.$openModal(<SysManageEdit saveUrl={saveUrl} sysD={res.data} id={id} />, {
                defaultButton: true,
                title: t,
                width: '700px',
                onOk: (modal, component, btn) => {
                    component.save().then(data => {
                        _this.voList.refresh()
                        modal.close();
                    }).catch(e => {
                    });
                },
                onCancel: () => {
                }
            });
        } else {
            _this.$Message.error(res.msg);
        }
    });
}

// 测算表导入回调
const importCallback = (status, ret) => {
    if (status === 'done') {
        _this.$Message.success(`${langData.base.appframe.showCase.importRecordSuccessful}`)
        refreshAllData();
    }
    if (status === 'error') {
        _this.$Message.error(ret.error.message)
        refreshAllData();
    }
}

// 重新跑批
const handleReRun = () => {
    _this.$Modal.confirm({
        title: '操作提示',
        content: '新跑批将清空当前数据，请确认是否重新跑批？',
        onOk: () => {
            _this.$rest.post('/assetcategory/reRun/' + props.param.applyId, {}, null, 'after').then(res => {
                if (res) {
                    _this.$Message.success('重新跑批命令已发起，等待跑批完成...');
                    props.baseInfoRef.value._this.voInfo.refresh();
                    _this.voList.removeData();
                } else {
                    _this.$Message.error(res.message)
                }
            }).catch(error => {
                _this.$Message.error(error.message)
                // 处理异常
                console.log(error.message);
            })
        }
    });
}

// 导出测算表
const handleExportDetailList = () => {
    _this.$openLoading('下载中...')
    _this.$rest.download(`/assetcategory/exportDetailList/${props.param.applyId}`, 'get', {
        type: 'EASY',
        filename: '资产分类-测算表.xlsx'
    }, undefined, 'default', 'after').then(res => {
        _this.$closeLoading()
    })
}

// 导出调整清单
const handleExportClassLevelList = () => {
    _this.$openLoading('下载中...')
    _this.$rest.download(`/assetcategory/exportClassLevelList/${props.param.applyId}`, 'get', {
        type: 'EASY',
        filename: '资产分类-项目调整清单.xlsx'
    }, undefined, 'default', 'after').then(res => {
        _this.$closeLoading()
    })
}

const tableOnChange = (record, code) => {
    // 本期五级分类认定建议 nowFiveClass 变更
    // 本期管理分类认定建议 nowManageClass 变更
    if (['nowFiveClass', 'nowManageClass'].includes(code)) {
        const level = code === 'nowFiveClass' ? ('01/' + record.nowFiveClass + '/') : ('02/' + record.nowManageClass + '/');
        _this.$rest.post('/assetcategory/updateClassLevel/' + level + record.id, {}, null, 'after').then(res => {
            if (res.code === '00000000') {
                const preFiveVoList = props.preFiveRef.value._this.voList;
                const preManageVoList = props.preManageRef.value._this.voList;
                _this.voList.refresh();
                code === 'nowFiveClass' && preFiveVoList && preFiveVoList.refresh();
                code === 'nowManageClass' && preManageVoList && preManageVoList.refresh();
            } else {
                _this.$Message.error(res.msg);
            }
        }).catch(error => {
            _this.$Message.error(error.message)
            // 处理异常
            console.log(error.message);
        });
    }
}

// 刷新数据
const refreshAllData = () => {
    props.preFiveRef.value._this.voList.refresh();
    props.preManageRef.value._this.voList.refresh();
    props.baseInfoRef.value._this.voInfo.refresh();
    _this.voList.refresh();
}

const render = () => {
    return (
        <DataTable
            dataFormId="assetcategory-AssetCategoryDetailList"
            formReady={formReady}
            contextPath="after"
            pageSize={5}
            params={{ applyId: props.param.applyId }}
            onChange={tableOnChange}
        />
    )
}
</script>

<style lang='less'>
.txtSpace {
    white-space: pre-line;
}
</style>

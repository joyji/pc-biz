<template>
    <component :is='render'></component>
</template>

<script setup lang='jsx'>
import { TopFixed, rest } from '@amix/components';
import OrgManager from '../../System/Organization/OrgManager/index.vue'
import './index.less'
import { onUnmounted } from 'vue';

const _this = getCurrentInstance().proxy;
let insThis = {}
const props = defineProps({
    param: Object,
    publicNoticeId: String,
    reading: Boolean,
    preId: String,
});
const attrs = useAttrs()
const state = reactive({
    fileList: [],
    orgSelectedRows: [],
    roleSelectedRows: []
});
const orgRef = ref({})
const roleRef = ref({})
const targetSelectedRows = ref([])
const roleList = ref([])

onUnmounted(() => {
  
})

const formReady = (voinfo) => {
    insThis.voinfo = voinfo;
    insThis.voinfo.setItemTemplate('fileList', (value, element) => {
        return (
            <div>
                <Upload
                    fileList={state.fileList}
                    showFileList={true}
                    disabled={props.reading}
                    contextPath={'config'}
                    action={"/file/opr/uploadFile/simple"}
                    onChange={uploadFile}
                    onRemove={removeFile}
                    handlePreviewEvent={previewFile}
                    showUploadList={{ showRemoveIcon: true }}
                    name={'上传'}
                    buttonType={'link'}
                    multiple={true}></Upload>
                    <div style={{color:'red'}}>{'仅支持预览pdf、txt、json、doc、docx、ppt、pptx、png、jpg、gif、bmp、jpeg格式文件'}</div>
            </div>
        )
    })
    insThis.voinfo.setItemSuffix('choiceOrgName', () => <>
        <Icon type="Icon-Form-SelectPopup-Nomal" onClick={openOrgModal} />
        {!props.reading && <Button class="btnTableClear" type={''} style={{
            height: 20, lineHeight: '23px', cursor: 'pointer', marginLeft: '12px',
            height: '100%', border: 'none', borderTop: 'none', borderBottom: 'none', borderRight: 'none', background: 'none'
        }} size={'small'}
            onClick={
                () => {
                    targetSelectedRows.value = [];
                    insThis.voinfo.setValue("choiceOrgName", null)
                    insThis.voinfo.setValue("choiceOrg", null)
                }
            }>清空</Button>}
    </>)
    // insThis.voinfo.setItemTemplate('choiceOrgName', (text) => {
    //     return <div style={{ width: '100%' }}>
    //         <MultiTablePicker ref={orgRef}
    //             dataFormId="system-OrgList"
    //             params={{ orgId: '_ALL_' }}
    //             title={'请选择部门'}
    //             pageSize={10}
    //             contextPath={'config'}
    //             majorKey={'id'}
    //             majorText={'name'}
    //             defaultSelectedRows={state.orgSelectedRows}
    //             readOnly={props.reading}
    //             showClearBtn={!props.reading}
    //             onClear={() => {
    //                 state.orgSelectedRows = [];
    //                 setOrg()
    //             }}
    //             onOk={onSaveSelectedOrg}
    //             iconClick={chooseData}
    //         >
    //             {{
    //                 // 此处需要拼接 名称和信用码,需要使用 result 插槽,来自定义显示结果
    //                 result: () =>
    //                     <div class='pickerResult'>
    //                         {state.orgSelectedRows && state.orgSelectedRows.length > 0 ?
    //                             state.orgSelectedRows.map((it) =>
    //                                 <div class="seletedItem" style="{display: 'inline-flex',alignItems: 'center',background: '#ddd',borderRadius: '2px',padding:'4px 8px',margin: '0 8px 8px'}">
    //                                     <span class="txt">{it.name}</span>
    //                                     {props.reading ? '' : <Icon onClick={() => removeItem(it.id)} type='Icon-Btn-Delete3' style={{ color: 'red', fontSize: '22px' }}></Icon>}
    //                                 </div>
    //                             )
    //                             :
    //                             '未选择数据'
    //                         }
    //                     </div>
    //             }}
    //         </MultiTablePicker>
    //     </div>
    // })
    if (!insThis.voinfo.getValue('createdByVirName')) {
        insThis.voinfo.setValue('createdByVirName', _this.$cache.getUser().name)
        insThis.voinfo.setValue('createdBy', _this.$cache.getUser().name)


  }
  changeShowDocumentirectly(insThis.voinfo.getValue('showDocumentDirectly'))
  insThis.voinfo.setItemOnChange('showDocumentDirectly', (text) => {
    changeShowDocumentirectly(text)
  })
  changTopping(insThis.voinfo.getValue('topping'))
  insThis.voinfo.setItemOnChange('topping', (text) => {
    changTopping(text)
  })
};
const getOrgManagerSelectedRows = (rows) => {
    targetSelectedRows.value = rows
}
const openOrgModal = () => {
    _this.$openModal(<div class='publice-notice-info-orgManager'>
        <OrgManager getOrgManagerSelectedRows={getOrgManagerSelectedRows} selectionType={'multiple'}useTreeScroll={true}/></div>, {
        title: '请选择部门',
        width: '80%',
        defaultButton: true,
        onOk: (modal) => {
            let choiceOrgNames, choiceOrgs
            if (targetSelectedRows.value.length) {
                choiceOrgNames = []
                choiceOrgs = []
                targetSelectedRows.value.forEach(row => {
                    choiceOrgNames.push(row.name)
                    choiceOrgs.push(row.code)
                })
                choiceOrgNames = choiceOrgNames.join(',')
                choiceOrgs = choiceOrgs.join(',')
            } else {
                choiceOrgNames = null
                choiceOrgs = null
            }
            insThis.voinfo.setValue("choiceOrgName", choiceOrgNames)
            insThis.voinfo.setValue("choiceOrg", choiceOrgs)
            modal.close()
        }
    })
}
const changTopping = (value) => {
  insThis.voinfo.setItemVisible('weight', value === 'Y')
  insThis.voinfo.setItemRequired('weight', value === 'Y')
  if(value==='N'){
    insThis.voinfo.setValue('weight', null)
  }
}
const changeShowDocumentirectly = (value) => {
  if (value === 'N') {
    insThis.voinfo.setItemVisible('content', true)
    insThis.voinfo.setItemRequired('fileList', false)
    insThis.voinfo.setItemRequired('filePermit', false)
  } else {
    insThis.voinfo.setItemVisible('content', false)
    insThis.voinfo.setItemRequired('fileList', true)
    insThis.voinfo.setItemRequired('filePermit', true)

    }
}
const previewFile = (file) => {
    let fileId = file.fileId || file.response.data.fileId;
    let fileName = file.name || file.response.data.name;
    _this.$previewDocument({ fileId: fileId, fileName: fileName });
}
const chooseData = () => {
    if (props.reading) {
        return false;
    }
    return true;
}
// 点击弹层-确定事件
const onSaveSelectedOrg = (rows) => {
    const rowIds = state.orgSelectedRows.map(it => it.id);
    if (rows) {
        rows.forEach(row => {
            if (!rowIds.includes(row.id)) {
                // 用于回写到结果面板上
                state.orgSelectedRows.push({ id: row.id, name: row.name });
            }
        })
        orgRef.value.setSelectedRows(state.orgSelectedRows);
        setOrg()
    }
}
// 点击弹层-确定事件
const onSaveSelectedRole = (rows) => {
    const rowIds = state.roleSelectedRows.map(it => it.id);
    if (rows) {
        rows.forEach(row => {
            if (!rowIds.includes(row.id)) {
                // 用于回写到结果面板上
                state.roleSelectedRows.push({ id: row.id, name: row.name });
            }
        })
        roleRef.value.setSelectedRows(state.roleSelectedRows);
        setRole()
    }
}
// 单个删除
const removeItem = (id) => {
    state.orgSelectedRows = state.orgSelectedRows.filter(it => it.id !== id);
    nextTick(() => {
        orgRef.value && orgRef.value.removeItem && orgRef.value.removeItem(state.orgSelectedRows, id);
    })
    setOrg()
}
// 单个删除
const removeRole = (id) => {
    state.roleSelectedRows = state.roleSelectedRows.filter(it => it.id !== id);
    nextTick(() => {
        roleRef.value && roleRef.value.removeItem && roleRef.value.removeItem(state.roleSelectedRows, id);
    })
    setOrg()
}
const setOrg = () => {
    if (state.orgSelectedRows != null && state.orgSelectedRows.length > 0) {
        const choiceOrgNames = [];
        const choiceOrgs = [];
        state.orgSelectedRows.forEach(row => {
            choiceOrgNames.push(row.name)
            choiceOrgs.push(row.code)
        })
        insThis.voinfo.setValue("choiceOrgName", choiceOrgNames.join(','))
        insThis.voinfo.setValue("choiceOrg", choiceOrgs.join(','))
    } else {
        insThis.voinfo.setValue("choiceOrgName", null)
        insThis.voinfo.setValue("choiceOrg", null)
    }
}
const setRole = () => {
    if (state.roleSelectedRows != null && state.roleSelectedRows.length > 0) {
        const choiceRoleNames = [];
        const choiceRoles = [];
        state.roleSelectedRows.forEach(row => {
            choiceRoleNames.push(row.name)
            choiceRoles.push(row.id)
        })

        insThis.voinfo.setValue("choiceRoleName", choiceRoleNames.join(','))
        insThis.voinfo.setValue("choiceRole", choiceRoles.join(','))
    } else {
        insThis.voinfo.setValue("choiceRoleName", null)
        insThis.voinfo.setValue("choiceRole", null)
    }
}
const dateReady = (voinfo) => {
    insThis.voinfo = voinfo;
    state.fileList = insThis.voinfo.getValue('fileList') || []
    changePublishRange(insThis.voinfo.getValue('publishRange'))
    insThis.voinfo.setItemOnChange('publishRange', (text) => {
        changePublishRange(text)
    })

};
const changePublishRange = (value) => {
    if (value === 'Company') {
        insThis.voinfo.setItemVisible('choiceOrgName', false)
        insThis.voinfo.setItemVisible('choiceRoleName', false)
        insThis.voinfo.setItemRequired('choiceOrgName', false)
        insThis.voinfo.setItemRequired('choiceRoleName', false)

    }
    if (value === 'Org') {
        insThis.voinfo.setItemVisible('choiceOrgName', true)
        insThis.voinfo.setItemVisible('choiceRoleName', false)
        insThis.voinfo.setItemRequired('choiceRoleName', false)

        insThis.voinfo.setItemRequired('choiceOrgName', true)
    }
    if (value === 'Role') {
        insThis.voinfo.setItemVisible('choiceOrgName', false)
        insThis.voinfo.setItemRequired('choiceOrgName', false)
        insThis.voinfo.setItemVisible('choiceRoleName', true)
        insThis.voinfo.setItemRequired('choiceRoleName', true)
        const func = () => {
            let role = insThis.voinfo.getValue('choiceRole');
            role && (role = role.split(','))
            roleList.value.forEach(item => {
                if (Array.isArray(role) && role.includes(item.id)) {
                    const isExist = state.roleSelectedRows.find(row => row.id === item.id);
                    !isExist && state.roleSelectedRows.push(item)
                }
            })
            insThis.voinfo.setItemTemplate('choiceRoleName', (text) => {
                return <div style={{ width: '100%' }}>
                    <MultiTablePicker ref={roleRef}
                        dataFormId="system-RoleList"
                        title={'请选择角色'}
                        pageSize={10}
                        contextPath={'config'}
                        majorKey={'id'}
                        majorText={'name'}
                        defaultSelectedRows={state.roleSelectedRows}
                        readOnly={props.reading}
                        showClearBtn={!props.reading}
                        onClear={() => {
                            state.roleSelectedRows = [];
                            setRole()
                        }}
                        onOk={onSaveSelectedRole}
                        iconClick={chooseData}
                    >
                        {{
                            // 此处需要拼接 名称和信用码,需要使用 result 插槽,来自定义显示结果
                            result: () =>
                                <div class='pickerResult'>
                                    {state.roleSelectedRows && state.roleSelectedRows.length > 0 ?
                                        state.roleSelectedRows.map((it) =>
                                            <div class="seletedItem" style="{display: 'inline-flex',alignItems: 'center',background: '#ddd',borderRadius: '2px',padding:'4px 8px',margin: '0 8px 8px'}">
                                                <span class="txt">{it.name}</span>
                                                {props.reading ? '' : <Icon onClick={() => removeRole(it.id)} type='Icon-Btn-Delete3' style={{ color: 'red', fontSize: '22px' }}></Icon>}
                                            </div>
                                        )
                                        :
                                        '未选择数据'
                                    }
                                </div>
                        }}
                    </MultiTablePicker>
                </div>
            })
        }
        if (!roleList.value.length) {
            rest.post(`/dataform/data/list/system-RoleList/1=1/1=1/0-999`).then(res => {
                roleList.value = res.body.dataList;
                func()
            })
        } else {
            func()
        }
        
    }
}
const uploadFile = (status, res, fileList) => {
  if (status === 'done') {
    let fileListRes = insThis.voinfo.getValue('fileList') || []
    fileListRes.push(res.response.data)
    insThis.voinfo.setValue('fileList', fileListRes)
  }
}
const removeFile = (info) => {
    console.log(info);
    _this.$rest.post(`/common/NoticeController/removedFieldInNotice/${insThis.voinfo.getValue('publicNoticeId')}/${info.fileId || info.response?.data?.fileId}`).then(res => {
        var fileList = insThis.voinfo.getValue('fileList').filter(item => item.fileId !== (info.fileId || info.response?.data?.fileId))
        state.fileList = fileList
        insThis.voinfo.setValue('fileList', fileList)
    })

}
const summarySave = (flag) => {
  insThis.voinfo.setValue('publicNoticeId', props.publicNoticeId)
  nextTick(()=>{
    insThis.voinfo.saveData((err, values) => {
      if (err) {
        _this.$Message.error(langData.base.appframe.configuration.saveFailed);
      } else {
        if (flag) {
          const data = insThis.voinfo.getData()
          data.status = 'Published'
          _this.$rest.post('/dataform/invoke/configuration-PublicNoticeList/updatePublicNoticeStatus', data).then(res => {
            _this.$Message.success('发布成功！');
            _this.$refresh()
          })
        }
        _this.$flexTabs.refresh(props.preId)
      }
    }, { ...insThis.voinfo.getData(), noticeFileid: (insThis.voinfo.getValue('fileList') || []).map(i => i.fileId).join(',') })
  })

};
const publish = () => {
    _this.$Modal.confirm({
        title: '确认',
        content: '是否直接发布公告？',
        onOk: () => {
            summarySave(true)

        }
    })
}
const render = () => {
    const { publicNoticeId, reading } = props;
    return (
<TopFixed
                title={'公告详情'}
                button={
                    <>
                    <Button onClick={() => { _this.$flexTabs.close(props.param.__id) }}>{langData.base.src.components.cancel}</Button>&nbsp;
                    <Button type={'primary'} onClick={() => { summarySave() }} disabled={reading}>{langData.base.src.components.save}</Button>&nbsp;
                    <Button type={'primary'} onClick={() => { publish() }} disabled={reading}>{'直接发布'}</Button></>
                }
                >

        <DetailInfo
            dataFormId="configuration-PublicNoticeInfo"
            params={publicNoticeId ? { id: props.publicNoticeId } : { id: null }}
formReady={formReady}
                            dataReady={dateReady}
            reading={reading}

        />    
</TopFixed>
                
           
    )
}
</script>
<style lang='less' scoped>
.ant-upload-list-item-actions {
    white-space: nowrap;
}
</style>

import { getComponentLangData } from '../../utils/lang';

const AddType = 'add'
const EditType = 'edit'
const InfoType = 'info'
const DeleteType = 'delete'
const UploadType = 'upload'
const ImportType = 'import'
const DownLoadType = 'download'
const ExportType = 'export'

const typeMap = {
    [AddType]: 'primary',
    [EditType]: 'primary',
    [InfoType]: 'default',
    [DeleteType]: 'primary',
    custom: 'default'
}
const btnMap = {
    [AddType]: ['plus', getComponentLangData().add],
    [EditType]: ['edit', getComponentLangData().edit],
    [InfoType]: ['Icon-Message-Warning-2-Small1', getComponentLangData().info],
    [DeleteType]: ['delete', getComponentLangData().delete],
    [UploadType]: ['Icon-Btn-Upload-4', getComponentLangData().upload],
    [ImportType]: ['Icon-Btn-Upload-4', getComponentLangData().import],
    [DownLoadType]: ['Icon-Btn-Download-4', getComponentLangData().download],
    [ExportType]: ['Icon-Btn-Download-4', getComponentLangData().export],
    custom: [undefined, undefined]
}

export {
    AddType,
    EditType,
    InfoType,
    DeleteType,
    UploadType,
    ImportType,
    DownLoadType,
    ExportType,
    typeMap,
    btnMap
}

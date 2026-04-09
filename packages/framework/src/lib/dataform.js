import * as rest from './rest'
import config from './config'

export const getAdmin = (url, param) => rest.get(`${config.webApi.dataFormAdmin}${url}`, param)

export const postAdmin = (url, param) => rest.post(`${config.webApi.dataFormAdmin}${url}`, param)

export const deleteAdmin = (url, param) => rest.post(`${config.webApi.dataFormAdmin}${url}`, param)

export const devtoolDataform = (id, tables) => rest.get(`${config.webApi.devtoolDataform}/${id}/from-table-elements/${tables}`)


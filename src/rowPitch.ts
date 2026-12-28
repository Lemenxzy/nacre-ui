import { context } from 'nsh'

/**
 * 密排的行每一行连同行间一共多高：行里能点的小块往外补命中区，补满这一行为止。再多就盖住上一行，那一行的下半截点下去算到这一行头上（组件标准 2.2）。
 * 不给就不限
 */
export const RowPitchContext = context<() => number | undefined>(() => undefined)

export interface Config {
  path: string
  action: Function
}

function maskMainForArray<T, U extends keyof T> (data: T[], pathNames: U[], action: Function): T[] {
  if (pathNames.length === 1) {
    return data.map((v) => action(v))
  }
  const paths = pathNames.slice(1)
  return data.map((v) => maskMain(v, paths, action))
}

function maskMain<T, U extends keyof T> (data: T, pathNames: U[], action: Function): T {
  if (data == null) {
    return data
  }
  if (pathNames.length === 0) {
    return data
  }

  type Value = NonNullable<T>[U]
  const bracketsIndex = (pathNames[0] as string).indexOf('[]')
  if (bracketsIndex < 0) {
    const key = pathNames[0]
    if (data[key] === undefined) {
      return data
    }
    if (pathNames.length === 1) {
      data[key] = action(data[key])
      return data
    }
    data[key] = maskMain(
      data[key],
      pathNames.slice(1) as (keyof Value)[],
      action
    )
    return data
  }

  if (bracketsIndex === 0) {
    if (!Array.isArray(data)) {
      return data
    }
    return maskMainForArray(data, pathNames, action) as unknown as T
  }

  const key = (pathNames[0] as string).slice(0, bracketsIndex) as U
  if (!Array.isArray(data[key])) {
    return data
  }

  type Item = Extract<Value, unknown[]>[number]
  data[key] = maskMainForArray(
    data[key] as Item[],
    pathNames as (keyof Item)[],
    action
  ) as Value
  return data
}

export function mask<T> (data: T, config: Config): T {
  return maskMain(
    data,
    config.path.split('.').slice(1) as(keyof T)[],
    config.action
  )
}

export function masks<T> (data: T, configList: Config[]): T {
  for (const config of configList) {
    data = mask(data, config)
  }
  return data
}

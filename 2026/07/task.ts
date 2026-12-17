import { Queue } from '../../base'

export async function taskOne(input: string[]): Promise<void> {
    parse(input, 'SHOVEL')
    //console.log(getAnswer(input, 'SHOVEL').join(','))

}

export async function taskTwo(input: string[]): Promise<void> {
    parse(input, 'X')
    //console.log(getAnswer(input, 'X').join(','))
}

function parse(input: string[], goal: string) {
    const names = new Set<string> 
    let equations: Equation[] = []
    for (const i of input) {
        if (i.includes('at')) {
            const parts = i.split(' is at ')
            const name = parts[0]
            const pos = parts[1].split(',').map(Number)
            names.add(name)
            equations.push({left: [{factor:1,var:name}], right:pos})
        } else if (i.includes('from')) {
            const parts1 = i.split(' is ')
            const target = parts1[0]
            const parts2 = parts1[1].split(' from ')
            const offset = parts2[0].split(',').map(Number)
            const origin = parts2[1]
            if (origin == target) throw "1"
            names.add(target)
            names.add(origin)
            equations.push({
                left: [{factor: 1, var: target}, {factor: -1, var: origin}],
                right: offset
            })
        } else if (i.includes('between')) {
            const parts = i.split(' is between ')
            const target = parts[0]
            const origins = parts[1].split(' and ')
            if (origins[0] == target) throw "2"
            if (origins[1] == target) throw "3"
            if (origins[0] == origins[1]) throw "4"
            names.add(target)
            names.add(origins[0])
            names.add(origins[1])
            equations.push({
                left:[
                    {factor: 1, var: origins[0]},
                    {factor: 1, var: origins[1]},
                    {factor: -2, var: target}
                ],
                right: [0,0]
            })
        }
    }
    const solvedVars = new Map<string, number[]>()
    let hadChanges = false
    do {
        hadChanges = false
        for (const eq of equations) {
            if (eq.left.length == 1) {
                if (solvedVars.has(eq.left[0].var)) continue
                const fac = eq.left[0].factor
                solvedVars.set(eq.left[0].var, [eq.right[0]/fac, eq.right[1]/fac])
                hadChanges = true
            } else {
                for (const factor of eq.left) {
                    if (solvedVars.has(factor.var)) {
                        const value = solvedVars.get(factor.var)!
                        eq.right[0] -= value[0] * factor.factor
                        eq.right[1] -= value[1] * factor.factor

                        factor.factor = 0
                        hadChanges = true
                    }
                }
                eq.left = eq.left.filter(f => f.factor != 0)
            }
        }
    } while(hadChanges)
    
    if (solvedVars.has(goal)) {
        console.log(solvedVars.get(goal)?.join(','))
        return
    }

    equations = equations.filter(e => e.left.length >= 2)

    const varUsageCount = new Map<string, number>()
    for (const name of names) varUsageCount.set(name, 0)
    for (const eq of equations) {
        for (const f of eq.left) 
            varUsageCount.set(f.var, varUsageCount.get(f.var)!+1)
    }
    for (const name of names) {
        if (varUsageCount.get(name)! == 0) varUsageCount.delete(name)
    }
    const equationMap = new Map<number, Equation>()
    for (const eq of equations.entries()) {
        equationMap.set(eq[0], eq[1])
    }
    console.log(varUsageCount)
    while(varUsageCount.size > 1) {
        let min = Infinity
        let minValue = ''
        for (const variable of varUsageCount.keys()) {
            if (variable == goal) continue
            const count = varUsageCount.get(variable)!
            if (count < min) {
                min = count
                minValue = variable
            }
        }
        if (minValue == '') {
            console.log('Found no var')
            break
        }
        let equationIndexes: number[] = []
        let pivot = -1
        let maxFactor = -1
        for (const [i,e] of equations.entries()) {
            const wholeFac = e.left.find(f => f.var == minValue)
            if (wholeFac != undefined) {
                equationIndexes.push(i)
                const fac = Math.abs(wholeFac.factor)
                if (fac > maxFactor) {
                    pivot = i
                    maxFactor = fac
                }
            }
        }
        if (equationIndexes.length == 0) {
            varUsageCount.delete(minValue)
            continue
        }
        equationIndexes = equationIndexes.filter(e => e != pivot)

        const pivotEquation = equations[pivot]
        const pivotFactor = pivotEquation.left.find(f => f.var == minValue)!.factor
        for (const f of pivotEquation.left) {
            varUsageCount.set(f.var, varUsageCount.get(f.var)! - 1)
        }
        
        for (const eqI of equationIndexes) {
            const equation = equations[eqI]
            const eqFactor = equation.left.find(f => f.var == minValue)!.factor
            const addFactor = - eqFactor / pivotFactor

            for (const pivotFactor of pivotEquation.left) {
                const eqFactor = equation.left.find(e => e.var == pivotFactor.var)
                if (eqFactor) {
                    eqFactor.factor += addFactor * pivotFactor.factor
                } else {
                    equation.left.push({
                        var: pivotFactor.var,
                        factor: addFactor * pivotFactor.factor
                    })
                    varUsageCount.set(pivotFactor.var, varUsageCount.get(pivotFactor.var)! + 1)
                }
            }

            equation.right[0] += addFactor * pivotEquation.right[0]
            equation.right[1] += addFactor * pivotEquation.right[1]

            equation.left = equation.left.filter(f => f.factor != 0)
            
        }

        equations.splice(pivot, 1)
        varUsageCount.delete(minValue)
    }
    
    const finalEquation = equations[0]
    const goalF = finalEquation.left[0].factor
    const result = [
        finalEquation.right[0] / goalF,
        finalEquation.right[1] / goalF
    ]
    console.log(result.join(','))
}

interface Equation {
    left: Factor[]
    right: number[]
}

interface Factor {
    factor: number
    var: string
}
/*
function getAnswer(input: string[], goal: string) {
    const _G: Record<string, NodeCollection> = {}
    function G(name: string) {
        if (_G[name] === undefined) _G[name] = new NodeCollection(name)
        return _G[name]
    }

    for (const i of input) {
        if (i.includes('at')) {
            const parts = i.split(' is at ')
            G(parts[0]).resolved = new ResolvedNode(parts[1].split(',').map(Number))
        } else if (i.includes('from')) {
            const parts1 = i.split(' is ')
            const target = parts1[0]
            const parts2 = parts1[1].split(' from ')
            const offset = parts2[0].split(',').map(Number)
            const origin = parts2[1]
            G(target).calcNodes.push(new FromNode(G(origin), offset))
            G(origin).calcNodes.push(new FromNode(G(target), [-offset[0], -offset[1]]))
        } else if (i.includes('between')) {
            const parts = i.split(' is between ')
            const target = parts[0]
            const origins = parts[1].split(' and ')
            G(target).calcNodes.push(new MiddleNode(G(origins[0]), G(origins[1])))
            G(origins[0]).calcNodes.push(new EdgeNode(G(origins[1]), G(target)))
            G(origins[1]).calcNodes.push(new EdgeNode(G(origins[0]), G(target)))
        } else {
            throw 'what is this: ' + i;
        }
    }
    const vals = Object.values(_G)
    console.log(vals.filter(v => v.resolved == undefined && v.calcNodes.length > 1))

    console.log(G('A').get())
    console.log(G('B').get())
    console.log(G('C').get())
    console.log(G('D').get())
    console.log(G('E').get())
    return []

}*/


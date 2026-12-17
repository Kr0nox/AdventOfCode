import { Queue } from '../../base'

export async function taskOne(input: string[]): Promise<void> {
    const _rooms = splitRooms(input).map(parseRoom)
    const rooms: Record<string, Room> = {}
    let currentDistanceMaps: Record<string, DistanceMap> = {}
    for (const r of _rooms) {
        rooms[r.id] = r
    }
    for (const r of _rooms) {
        currentDistanceMaps[r.id] = getMundaneDistanceMap(buildFirstRecursion(rooms, r.recursive))
    }
    
    for (let depth = 0; depth < 8; depth++) {
        const newDistances: Record<string, DistanceMap> = {}
        for (const room of _rooms) {
            newDistances[room.id] = getRecursiveDistanceMap(room.recursive, currentDistanceMaps)
        }
        currentDistanceMaps = newDistances
    }
    //console.log(getRecursiveDistanceMap(rooms['T'].recursive, currentDistanceMaps))
    console.log(currentDistanceMaps['T']['L']?.map(r => r.distance)[0])
}

export async function taskTwo(input: string[]): Promise<void> {
}

function splitRooms(input: string[]): string[][] {
    let currentRoom: string[] = [input[0]]
    const rooms: string[][] = []
    let i = 1;
    while(i < input.length) {
        if (input[i].startsWith('Room')) {
            rooms.push(currentRoom)
            currentRoom = []
        }
        currentRoom.push(input[i])
        i++
    }
    rooms.push(currentRoom)
    return rooms
}

function parseRoom(input: string[]): Room {
    const id = input[0].split('"')[1]
    const recursive: string[] = []
    const mundane: string[] = []
    let i = 2
    while(input[i].length > 0) {
        recursive.push(input[i])
        i++
    }
    i++
    while (i < input.length && input[i].length > 0) {
        mundane.push(input[i])
        i++
    }
    return {
        id,recursive,mundane,
    }
}

function getRecursiveDistanceMap(recursive: string[], previousDistances: Record<string, DistanceMap>): DistanceMap {
    return {
        T:getRecursiveDistanceMapForSide(recursive, previousDistances, 'T'),
        L:getRecursiveDistanceMapForSide(recursive, previousDistances, 'L'),
        B:getRecursiveDistanceMapForSide(recursive, previousDistances, 'B'),
        R:getRecursiveDistanceMapForSide(recursive, previousDistances, 'R')
    }
    
}

function getRecursiveDistanceMapForSide(recursive: string[], previousDistances: Record<string, DistanceMap>, side: Side): Goal[] {
    const D = new Map<string, number>()
    const Q = new Queue<Pos>()
    const middle = Math.floor(recursive.length / 2)
    const ends: Pos[] = [
        {x:0,y:middle,side:'L'},
        {x:middle,y:0,side:'T'},
        {x:recursive.length-1,y:middle,side:'R'},
        {x:middle,y:recursive.length-1,side:'B'}
    ]
    const start = ends.find(e => e.side == side)!
    Q.push(start)
    D.set(s(start), 0)

    while (!Q.isEmpty()) {
        const q = Q.pop()
        const diff = exitDiff[q.side]
        const x = q.x+diff[0]
        const y = q.y+diff[1]
        const curD = D.get(s(q))!
        if (x>=0&&y>=0&&x<recursive.length&&y<recursive.length) {
            const p: Pos = {x,y,side:OPPO[q.side]}
            const sP = s(p)
            //console.log(1,q,p)
            if (!D.has(sP)) {
                D.set(sP, curD+1)
                Q.push(p)
            }
        }
        //console.log(recursive[q.y][q.x], previousDistances[recursive[q.y][q.x]], q.side)
        const goals = previousDistances[recursive[q.y][q.x]][q.side]
        for (const goal of goals) {
            const p = {x:q.x,y:q.y,side:goal.side}
            const sP = s(p)
            if (D.has(sP)) continue
            D.set(sP, curD + goal.distance)
            Q.push(p)
        }
        
    }

    //console.log(D)
    const reachedGoals: Goal[] = ends.map(e => ({side: e.side, distance: D.get(s(e)) ?? 0})).filter(g => g.distance > 0)
    return reachedGoals

    interface Pos {
        x: number,
        y: number,
        side: Side
    }
    function s(p:Pos) {
        return p.x+'|'+p.y+'|'+p.side
    }
}

const OPPO: Record<Side, Side> = {
    T:'B',B:'T',L:'R',R:'L'
}
const exitDiff: Record<Side, number[]> = {
    T: [0,-1],
    B: [0,1],
    L: [-1,0],
    R: [1,0]
}


function getMundaneDistanceMap(mundane: string[]): DistanceMap {
    return {
        T:getMundaneDistanceMapForStart('T', mundane),
        L:getMundaneDistanceMapForStart('L', mundane),
        B:getMundaneDistanceMapForStart('B', mundane),
        R:getMundaneDistanceMapForStart('R', mundane)
    }
}

function getMundaneDistanceMapForStart(startSide: Side, mundane: string[]): Goal[] {
    const D = new Map<string, number>()
    const Q = new Queue<number[]>()
    const middle = Math.floor(mundane.length / 2)
    let start: number[] = []
    if (startSide == 'T') start = [middle, 0]
    if (startSide == 'B') start = [middle, mundane.length-1] 
    if (startSide == 'L') start = [0, middle]
    if (startSide == 'R') start = [mundane.length-1, middle]

    Q.push(start)
    D.set(st(...start), 0)

    while(!Q.isEmpty()) {
        const q = Q.pop()
        const dist = D.get(st(...q))!

        for (const dir of [[1,0],[0,1],[-1,0],[0,-1]]) {
            const x = q[0]+dir[0]
            const y = q[1]+dir[1]
            if (x<0||y<0||x>=mundane[0].length||y>=mundane.length) continue
            if (mundane[y][x] == '#') continue
            const s = st(x,y)
            if (D.has(s)) continue
            D.set(s, dist+1)
            Q.push([x,y])
        }
    }
    const goals: Goal[] = ([
        { side: 'T', distance: D.get(st(middle, 0)) ?? 0 },
        { side: 'B', distance: D.get(st(middle, mundane.length-1)) ?? 0 },
        { side: 'L', distance: D.get(st(0, middle)) ?? 0 },
        { side: 'R', distance: D.get(st(mundane.length-1, middle)) ?? 0 },
    ] as Goal[]).filter(g => g.distance > 0)
    return goals

    function st(...x: number[]) {
        return x[0]+'|'+x[1]
    }
}

type Side = 'T'|'B'|'R'|'L'

interface Room {
    id: string
    recursive: string[]
    mundane: string[]
}


type DistanceMap = Record<Side, Goal[]>

interface Goal {
    side: Side
    distance: number
}

const SIDES: Side[] = ['T', 'B', 'L', 'R']

function buildFirstRecursion(rooms: Record<string, Room>, recursive: string[]): string[] {
    const result: string[] = []
    for (let y = 0; y < recursive.length; y++) {
        for (let lowerY = 0; lowerY < recursive.length; lowerY++) {
            let line = ''
            for(let x = 0; x < recursive.length; x++) {
                line += rooms[recursive[y][x]].mundane[lowerY]
            }
            result.push(line)
        }
    }
    return result
}
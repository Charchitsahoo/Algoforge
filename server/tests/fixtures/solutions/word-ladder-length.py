class Solution:
    def ladderLength(self, beginWord, endWord, wordList):
        words = set(wordList)
        if endWord not in words:
            return 0
        words.discard(beginWord)
        frame = [beginWord]
        steps = 1
        while frame:
            nxt = []
            for w in frame:
                if w == endWord:
                    return steps
                for i in range(len(w)):
                    for c in 'abcdefghijklmnopqrstuvwxyz':
                        cand = w[:i] + c + w[i + 1:]
                        if cand in words:
                            words.discard(cand)
                            nxt.append(cand)
            frame = nxt
            steps += 1
        return 0

"""Local retrieval. Filter before embedding. Offsets count Unicode code points."""
from collections import Counter
from datetime import date, datetime, timezone
from hashlib import sha256
from math import isfinite
import os


def passages(documents, as_of):
    if not isinstance(documents, list) or not 1 <= len(documents) <= 200:
        raise ValueError('Supply 1–200 source documents.')
    result, excluded, total = [], Counter(), 0
    for index, item in enumerate(documents, 1):
        doc = {'text': item} if isinstance(item, str) else item
        if not isinstance(doc, dict):
            raise ValueError('Use text or a source document object.')
        # Unlabelled documents preserve the local, user-supplied text contract.
        if doc.get('authorized', True) is not True or doc.get('access', 'allowed') != 'allowed':
            excluded['access'] += 1
            continue
        if doc.get('status', 'current') != 'current' or doc.get('superseded', False) is not False:
            excluded['status'] += 1
            continue
        start = date.fromisoformat(doc.get('valid_from', '0001-01-01'))
        end = date.fromisoformat(doc.get('valid_until', '9999-12-31'))
        if not start <= as_of <= end:
            excluded['date'] += 1
            continue
        text = doc.get('text')
        if not isinstance(text, str) or not text.strip():
            raise ValueError('Supply nonempty document text.')
        total += len(text)
        if len(text) > 100000 or total > 800000:
            raise ValueError('Split the corpus into documents of up to 100,000 characters and batches up to 800,000.')
        metadata = {k: doc[k] for k in ('name', 'section', 'version', 'valid_from', 'valid_until', 'policy_id') if k in doc}
        if any(not isinstance(s, str) or len(s) > 200 for s in metadata.values()):
            raise ValueError('Each source label must be text of at most 200 characters.')
        digest = sha256(text.encode()).hexdigest()
        for offset in range(0, len(text), 480):
            stop = min(len(text), offset + 600)
            if text[offset:stop].strip():
                result.append(dict(metadata, document=index, citation=f'D{index}:{offset}-{stop}',
                                   text_sha256=digest, text=text[offset:stop]))
            if stop == len(text):
                break
    return result, dict(excluded)


def retrieve(data, cache):
    query = data.get('query')
    if not isinstance(query, str) or not query.strip() or len(query) > 2000:
        raise ValueError('Supply a nonempty search query up to 2,000 characters.')
    as_of = date.fromisoformat(data['as_of']) if 'as_of' in data else datetime.now(timezone.utc).date()
    chunks, excluded = passages(data.get('documents'), as_of)
    if not chunks:
        raise ValueError('No eligible evidence. Check source access and effective dates.')
    from fastembed import TextEmbedding
    import numpy as np
    model = TextEmbedding(model_name='sentence-transformers/all-MiniLM-L6-v2',
                          cache_dir=os.environ.get('POWER_CHORDS_EMBEDDINGS_CACHE', str(cache)), threads=2,
                          local_files_only=os.environ.get('HF_HUB_OFFLINE') == '1')
    q = next(iter(model.embed([query])))
    scored = []
    for part, vector in zip(chunks, model.embed([c['text'] for c in chunks]), strict=True):
        similarity = float(np.dot(q, vector) / (np.linalg.norm(q) * np.linalg.norm(vector)))
        if isfinite(similarity) and similarity >= 0.25:
            scored.append(dict(part, similarity=similarity))
    scored.sort(key=lambda entry: -entry['similarity'])
    return dict(engine='MiniLM ONNX embeddings', as_of=as_of.isoformat(), excluded=excluded,
                passages=len(chunks), min_similarity=0.25, matches=scored[:5])

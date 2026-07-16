# Deploying the EdgeWorker to Akamai

The code in `edgeworker/` is written against the real Akamai EdgeWorkers + EdgeKV
APIs and is meant to be deployed to an actual Akamai property. This repo's
demo (`server/`, `dashboard/`) runs entirely locally and does not require any
of the steps below — they're here for completeness / to show the production path.

## Prerequisites
- An Akamai property with EdgeWorkers enabled
- `akamai` CLI with the `edgeworkers` package installed (`akamai install edgeworkers`)
- An EdgeKV namespace named `rate_limit_state` provisioned (`akamai edgekv create namespace`)

## Steps
1. Replace `edgeworker/edgekv.js` with Akamai's official helper library from
   [akamai/edgeworkers-examples](https://github.com/akamai/edgeworkers-examples/tree/master/edgekv/lib) —
   the version in this repo is a trimmed stub for readability.
2. Bundle: `akamai edgeworkers bundle edgeworker/ --output bundle.tgz`
3. Upload: `akamai edgeworkers upload <edgeworker-id> bundle.tgz`
4. Activate on staging, verify via the property hostname, then activate on production.

Full reference: [Akamai EdgeWorkers docs](https://techdocs.akamai.com/edgeworkers/docs).

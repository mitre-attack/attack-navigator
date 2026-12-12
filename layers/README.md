# ATT&CK Navigator Layers

A layer constitutes a set of annotations on the ATT&CK matrix for a specific technology domain. Layers can also store a default configuration of the view such as sorting, visible platforms, and more. The ATT&CK Navigator includes functionalities for exporting annotations into layer files, as well as the ability to import layer files for viewing.

See the latest [layer format specification](spec/v4.5/layerformat.md) for more information about Layer files.

## Which techniques appear in a JSON export?

Navigator saves changes to the matrix in the layer's `techniques` array. For example, if you add a comment to one technique and leave its neighbor at the default settings, the export includes the technique you commented on. Both can still appear on the matrix when you reopen the layer. Expanding a parent's sub-techniques also saves an entry for that parent, even if you haven't scored or commented on it.

By default, the JSON includes changes to techniques hidden by the current filters. Select **Only download annotations on visible techniques** to leave those entries out. Use the Excel export when you want a table of the matrix as displayed, including visible techniques with no annotations.

When comparing detection coverage across layers, start with the ATT&CK data for the layer's domain and ATT&CK version. Match annotations by technique ID and, when specified, tactic. Keep a missing entry distinct from an explicit score of zero.

## Sample Layers

This repository includes a couple of [sample layers](samples/) demonstrating example use cases of layers and the ATT&CK Navigator. The scripts used to generate these layer files can be found in the [mitreattack-python repository](https://github.com/mitre-attack/attack-scripts/tree/master/scripts/layers/samples). These scripts may serve as examples on how to access and work with [ATT&CK data](https://github.com/mitre/cti).

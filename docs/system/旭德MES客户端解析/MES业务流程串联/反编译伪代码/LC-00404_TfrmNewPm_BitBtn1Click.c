
void BitBtn1Click(int param_1)

{
  undefined *puVar1;
  char cVar2;
  int *in_FS_OFFSET;
  undefined1 *puVar3;
  undefined *puStack_24;
  undefined *puStack_20;
  undefined1 *puStack_1c;
  undefined1 auStack_14 [8];
  int iStack_c;
  undefined4 uStack_8;
  
  puStack_1c = &stack0xfffffffc;
  uStack_8 = 0;
  puStack_20 = &UNK_008f4a9a;
  puStack_24 = (undefined *)*in_FS_OFFSET;
  *in_FS_OFFSET = (int)&puStack_24;
  puVar3 = auStack_14;
  cVar2 = FUN_005a4464(*(undefined4 *)PTR_DAT_00a7db7c,param_1 + 0x4b8,&uStack_8,puVar3,&iStack_c);
  if (cVar2 != '\0') {
    *(undefined1 *)(param_1 + 0x4ac) = 0;
    if (iStack_c == 1) {
      *(undefined1 *)(param_1 + 0x4ac) = 1;
    }
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x37c),uStack_8);
    func_0x008f4aa8(param_1,param_1);
  }
  puVar1 = puStack_24;
  *in_FS_OFFSET = (int)puVar3;
  puStack_24 = &UNK_008f4aa1;
  FUN_00404894(&uStack_8,puVar3,puVar1);
  return;
}


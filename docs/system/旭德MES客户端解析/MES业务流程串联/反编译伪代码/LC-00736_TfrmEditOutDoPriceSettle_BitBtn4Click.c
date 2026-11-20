
void BitBtn4Click(int param_1)

{
  undefined *puVar1;
  char cVar2;
  int *in_FS_OFFSET;
  bool bVar3;
  undefined1 *puVar4;
  undefined *puStack_24;
  undefined *puStack_20;
  undefined1 *puStack_1c;
  undefined1 auStack_14 [8];
  undefined1 auStack_c [4];
  undefined4 uStack_8;
  
  puStack_1c = &stack0xfffffffc;
  uStack_8 = 0;
  puStack_20 = &UNK_009f5be0;
  puStack_24 = (undefined *)*in_FS_OFFSET;
  *in_FS_OFFSET = (int)&puStack_24;
  puVar4 = auStack_14;
  cVar2 = FUN_005a4464(*(undefined4 *)PTR_DAT_00a7db7c,param_1 + 0x42c,&uStack_8,puVar4,auStack_c);
  bVar3 = cVar2 == '\0';
  if (!bVar3) {
    FUN_00404c90(*(undefined4 *)(param_1 + 0x42c),&UNK_009f5bf4);
    if (!bVar3) {
      FUN_00451ab8(*(undefined4 *)(param_1 + 0x3f4),0);
    }
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x354),uStack_8);
  }
  puVar1 = puStack_24;
  *in_FS_OFFSET = (int)puVar4;
  puStack_24 = &UNK_009f5be7;
  FUN_00404894(&uStack_8,puVar4,puVar1);
  return;
}

